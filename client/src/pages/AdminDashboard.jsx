import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { Card, Row, Col, Statistic, Table, Tag, Typography, Button, Space, Input, QRCode, message } from 'antd';
import { CopyOutlined, ReloadOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const AdminDashboard = () => {
    const { id } = useParams();
    const [batch, setBatch] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchBatch = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`/api/batches/${id}`);
            setBatch(res.data);
        } catch (error) {
            message.error('Không thể tải thông tin đợt lì xì');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBatch();
    }, [id]);

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        message.success('Đã copy link!');
    };

    const columns = [
        {
            title: 'Thời gian',
            dataIndex: 'redeemedAt',
            key: 'redeemedAt',
            render: (text) => text ? new Date(text).toLocaleString('vi-VN') : '-',
        },
        {
            title: 'Người nhận (IP)',
            dataIndex: 'redeemedIp',
            key: 'redeemedIp',
            render: (text, record) => (
                <div>
                    {record.recipientName && <div><strong>{record.recipientName}</strong></div>}
                    <div style={{ fontSize: '0.8em', color: '#888' }}>{text || 'IP: ???'}</div>
                </div>
            ),
        },
        {
            title: 'Mệnh giá',
            dataIndex: 'amount',
            key: 'amount',
            render: (amount) => (
                <Text strong style={{ color: '#d32f2f' }}>
                    {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount)}
                </Text>
            ),
        }
    ];

    if (!batch) return <div>Loading...</div>;

    // Filter only redeemed for history
    const history = batch.envelopes ? batch.envelopes.filter(e => e.isRedeemed) : [];

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                <Title level={2}>{batch.title}</Title>
                <Button icon={<ReloadOutlined />} onClick={fetchBatch}>Làm mới</Button>
            </div>

            <Row gutter={16} style={{ marginBottom: 24 }}>
                <Col span={8}>
                    <Card>
                        <Statistic title="Tổng ngân sách" value={batch.stats.total} prefix="✉️" suffix="bao" />
                    </Card>
                </Col>
                <Col span={8}>
                    <Card>
                        <Statistic
                            title="Đã phát"
                            value={batch.stats.redeemed}
                            valueStyle={{ color: '#3f8600' }}
                        />
                    </Card>
                </Col>
                <Col span={8}>
                    <Card>
                        <Statistic
                            title="Còn lại"
                            value={batch.stats.remaining}
                            valueStyle={{ color: '#cf1322' }}
                        />
                    </Card>
                </Col>
            </Row>

            {batch.publicCode && (
                <Card title="Mã QR Phát Lì Xì (Quét để nhận ngẫu nhiên)" style={{ marginBottom: 24, textAlign: 'center', background: '#fff1f0', borderColor: '#ffa39e' }}>
                    <Space direction="vertical" align="center">
                        <div style={{ background: '#fff', padding: 16, borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                            <QRCode value={`${window.location.origin}/b/${batch.publicCode}`} size={220} />
                        </div>
                        <Text type="secondary">Đưa mã này cho mọi người quét</Text>
                        <Input
                            value={`${window.location.origin}/b/${batch.publicCode}`}
                            readOnly
                            addonAfter={<CopyOutlined onClick={() => copyToClipboard(`${window.location.origin}/b/${batch.publicCode}`)} />}
                            style={{ maxWidth: 400, marginTop: 16 }}
                        />
                    </Space>
                </Card>
            )}

            <Card title={`Lịch sử nhận thưởng (${history.length})`}>
                <Table
                    dataSource={history}
                    columns={columns}
                    rowKey="id"
                    pagination={{ pageSize: 10 }}
                    emptyText="Chưa có ai nhận lì xì"
                />
            </Card>

            <Card title="Cơ cấu giải thưởng còn lại" size="small" style={{ marginTop: 24 }}>
                {batch.stats.distribution && Object.entries(batch.stats.distribution).map(([amount, count]) => (
                    <Tag key={amount} color="gold" style={{ fontSize: 16, padding: '5px 10px', margin: 5 }}>
                        {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount)}:
                        <strong style={{ marginLeft: 5 }}>x{count}</strong>
                    </Tag>
                ))}
            </Card>
        </div>
    );
};

export default AdminDashboard;
