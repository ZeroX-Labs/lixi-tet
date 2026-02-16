const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');
const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Helper to generate secure random token
const generateToken = () => {
    return crypto.randomBytes(16).toString('hex');
};

// 1. Create Batch
app.post('/api/batches', async (req, res) => {
    const { title, wish, items, expiresAt } = req.body;
    // items: [{ amount: 10000, count: 10 }, { amount: 20000, count: 5 }]

    if (!items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: 'Invalid items' });
    }

    // Flatten items into a single array of amounts
    let amounts = [];
    items.forEach(item => {
        for (let i = 0; i < item.count; i++) {
            amounts.push(item.amount);
        }
    });

    // Shuffle amounts (Fisher-Yates)
    for (let i = amounts.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [amounts[i], amounts[j]] = [amounts[j], amounts[i]];
    }

    try {
        const result = await prisma.$transaction(async (tx) => {
            const batch = await tx.batch.create({
                data: {
                    title,
                    wish,
                    expiresAt: expiresAt ? new Date(expiresAt) : null,
                    publicCode: generateToken()
                }
            });

            const envelopesData = amounts.map(amount => ({
                batchId: batch.id,
                amount: amount,
                token: generateToken()
            }));

            await tx.envelope.createMany({
                data: envelopesData
            });

            return batch;
        });

        res.json(result);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to create batch' });
    }
});

// 2. Get Batch Details (For Admin)
app.get('/api/batches/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const batch = await prisma.batch.findUnique({
            where: { id },
            include: {
                envelopes: {
                    select: {
                        id: true,
                        token: true,
                        amount: true,
                        isRedeemed: true,
                        redeemedAt: true,
                        redeemedIp: true,
                        recipientName: true
                    },
                    orderBy: {
                        isRedeemed: 'desc' // Redeemed top? Or maybe index
                    }
                }
            }
        });

        if (!batch) return res.status(404).json({ error: 'Batch not found' });

        // Calculate stats
        const total = batch.envelopes.length;
        const redeemed = batch.envelopes.filter(e => e.isRedeemed).length;
        const remaining = total - redeemed;

        // Distribution of remaining
        const distribution = {};
        batch.envelopes.forEach(e => {
            if (!e.isRedeemed) {
                distribution[e.amount] = (distribution[e.amount] || 0) + 1;
            }
        });

        res.json({
            ...batch,
            stats: { total, redeemed, remaining, distribution }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// 3. Get Envelope Status (Public)
app.get('/api/envelopes/:token', async (req, res) => {
    const { token } = req.params;
    try {
        const envelope = await prisma.envelope.findUnique({
            where: { token },
            include: {
                batch: {
                    select: {
                        title: true,
                        wish: true,
                        expiresAt: true
                    }
                }
            }
        });

        if (!envelope) return res.status(404).json({ error: 'Envelope not found' });

        // Check expiration
        if (envelope.batch.expiresAt && new Date() > new Date(envelope.batch.expiresAt)) {
            return res.json({
                status: 'EXPIRED',
                message: 'This envelope has expired',
                wish: envelope.batch.wish
            });
        }

        if (envelope.isRedeemed) {
            return res.json({
                status: 'REDEEMED',
                message: 'This envelope has already been collected',
                wish: envelope.batch.wish,
                // Do not reveal amount if redeemed by someone else? 
                // Requirement says "Hiển thị trạng thái lì xì đã được nhận". 
                // Usually we don't show amount unless it was me, but here we don't have auth.
                // We'll just show it's redeemed.
            });
        }

        res.json({
            status: 'READY',
            wish: envelope.batch.wish,
            title: envelope.batch.title
        });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// 4. Redeem Envelope
app.post('/api/envelopes/:token/redeem', async (req, res) => {
    const { token } = req.params;
    const { recipientName } = req.body;
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;

    try {
        const result = await prisma.$transaction(async (tx) => {
            // Find and Lock
            // Note: Prisma doesn't strictly support SELECT FOR UPDATE easily without raw query in all versions, 
            // but we can rely on optimistic concurrency or atomic update if "isRedeemed" is query filter.

            // Attempt to update directly. unique constraint on token is key.
            // verifying status first
            const envelope = await tx.envelope.findUnique({
                where: { token }
            });

            if (!envelope) throw new Error('NOT_FOUND');
            if (envelope.isRedeemed) throw new Error('ALREADY_REDEEMED');

            // Check expiry
            const batch = await tx.batch.findUnique({ where: { id: envelope.batchId } });
            if (batch.expiresAt && new Date() > new Date(batch.expiresAt)) {
                throw new Error('EXPIRED');
            }

            // Update
            const updated = await tx.envelope.update({
                where: { token, isRedeemed: false }, // Optimistic locking
                data: {
                    isRedeemed: true,
                    redeemedAt: new Date(),
                    redeemedIp: ip,
                    recipientName: recipientName || null
                }
            });

            return updated;
        });

        res.json({
            status: 'SUCCESS',
            amount: result.amount,
            wish: 'Happy New Year!' // Or fetch from batch if needed, but we already have it in GET
        });

    } catch (error) {
        if (error.message === 'NOT_FOUND') return res.status(404).json({ error: 'Envelope not found' });
        if (error.message === 'ALREADY_REDEEMED' || error.code === 'P2025') {
            // P2025 is "Record to update not found" (failed where clause)
            return res.status(409).json({ error: 'Already redeemed', status: 'REDEEMED' });
        }
        if (error.message === 'EXPIRED') return res.status(410).json({ error: 'Expired', status: 'EXPIRED' });

        console.error(error);
        res.status(500).json({ error: 'Redemption failed' });
    }
});

// 5. Get Public Batch Info (Landing Page)
app.get('/api/public/campaign/:code', async (req, res) => {
    const { code } = req.params;
    try {
        const batch = await prisma.batch.findUnique({
            where: { publicCode: code },
            include: {
                envelopes: {
                    select: { isRedeemed: true }
                }
            }
        });

        if (!batch) return res.status(404).json({ error: 'Campaign not found' });

        if (batch.expiresAt && new Date() > new Date(batch.expiresAt)) {
            return res.json({ status: 'EXPIRED', wish: batch.wish });
        }

        const remaining = batch.envelopes.filter(e => !e.isRedeemed).length;
        if (remaining === 0) {
            return res.json({ status: 'EMPTY', wish: batch.wish });
        }

        res.json({
            status: 'READY',
            title: batch.title,
            wish: batch.wish,
            remaining // Optional: show "only X left!"
        });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// 6. Draw/Redeem from Batch
app.post('/api/public/campaign/:code/draw', async (req, res) => {
    const { code } = req.params;
    const { recipientName } = req.body;
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;

    try {
        const result = await prisma.$transaction(async (tx) => {
            const batch = await tx.batch.findUnique({
                where: { publicCode: code },
                include: { envelopes: { where: { isRedeemed: false } } }
            });

            if (!batch) throw new Error('NOT_FOUND');
            if (batch.expiresAt && new Date() > new Date(batch.expiresAt)) throw new Error('EXPIRED');
            if (batch.envelopes.length === 0) throw new Error('EMPTY');

            // Pick Random
            const randomIndex = Math.floor(Math.random() * batch.envelopes.length);
            const selectedEnvelope = batch.envelopes[randomIndex];

            // Lock & Update
            const updated = await tx.envelope.update({
                where: { id: selectedEnvelope.id, isRedeemed: false },
                data: {
                    isRedeemed: true,
                    redeemedAt: new Date(),
                    redeemedIp: ip,
                    recipientName: recipientName || null
                }
            });

            return updated;
        });

        res.json({
            status: 'SUCCESS',
            amount: result.amount,
            wish: 'Good luck!'
        });
    } catch (error) {
        if (error.message === 'NOT_FOUND') return res.status(404).json({ error: 'Batch not found' });
        if (error.message === 'EXPIRED') return res.status(410).json({ status: 'EXPIRED' });
        if (error.message === 'EMPTY') return res.status(409).json({ status: 'EMPTY' });

        console.error(error); // Could be race condition, retry typically handled by client or user
        res.status(500).json({ error: 'Draw failed' });
    }
});

// Admin: Invalidate / Delete (Optional - MVP)

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});
