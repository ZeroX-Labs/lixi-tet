import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button, Typography, Spin, message, Result, Input } from 'antd';
import { GiftOutlined, ScanOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const RedeemEnvelope = () => {
    const { token, code } = useParams();
    const [status, setStatus] = useState('LOADING'); // LOADING, READY, REDEEMING, SUCCESS, REDEEMED_ALREADY, EXPIRED, ERROR, EMPTY
    const [data, setData] = useState(null);
    const [redeemResult, setRedeemResult] = useState(null);

    const [recipientName, setRecipientName] = useState('');

    useEffect(() => {
        checkStatus();
    }, [token, code]);

    const checkStatus = async () => {
        try {
            let res;
            if (code) {
                // Mode: Draw from Batch (Master QR)
                console.log("Checking campaign:", code);
                res = await axios.get(`/api/public/campaign/${code}`);
            } else if (token) {
                // Mode: Specific Envelope
                console.log("Checking envelope:", token);
                res = await axios.get(`/api/envelopes/${token}`);
            } else {
                console.error("No token or code found");
                setStatus('ERROR');
                return;
            }

            setData(res.data);
            if (res.data.status) {
                const s = res.data.status;
                if (s === 'READY') setStatus('READY');
                else if (s === 'REDEEMED') setStatus('REDEEMED_ALREADY');
                else if (s === 'EXPIRED') setStatus('EXPIRED');
                else if (s === 'EMPTY') setStatus('EMPTY');
                else setStatus('ERROR'); // Default fallback
            }
        } catch (error) {
            console.error("Check status error:", error);
            setStatus('ERROR');
        }
    };

    const handleOpen = async () => {
        if (!recipientName.trim()) {
            // Optional: Force name? user said "thêm nhập tên", usually implies it's wanted. 
            // But let's make it optional as per my placeholder "tùy chọn" unless user specified mandatory.
            // I'll keep it optional for now, but send it.
        }

        setStatus('REDEEMING');
        try {
            let res;
            if (code) {
                res = await axios.post(`/api/public/campaign/${code}/draw`, { recipientName });
            } else {
                res = await axios.post(`/api/envelopes/${token}/redeem`, { recipientName });
            }

            setRedeemResult(res.data);
            setStatus('SUCCESS');
        } catch (error) {
            console.error("Redeem error:", error);
            const s = error.response?.data?.status;
            if (s === 'REDEEMED') setStatus('REDEEMED_ALREADY');
            else if (s === 'EXPIRED') setStatus('EXPIRED');
            else if (s === 'EMPTY') setStatus('EMPTY');
            else {
                message.error('Mở lì xì thất bại. Thử lại sau!');
                setStatus('READY');
            }
        }
    };

    // Components for different states
    const renderContent = () => {
        switch (status) {
            case 'LOADING':
                return <Spin size="large" tip="Đang kiểm tra..." />;

            case 'READY':
                return (
                    <div className="red-envelope-card">
                        <div className="coin-decoration">?</div>
                        <Title level={3} style={{ color: '#fff' }}>{data?.title || 'Lì Xì Tết'}</Title>
                        <Text className="wish-text" style={{ display: 'block', marginBottom: 30 }}>
                            {data?.wish || 'Chúc mừng năm mới!'}
                        </Text>
                        <div style={{ marginBottom: 20 }}>
                            <Input
                                placeholder="Nhập tên của bạn (tùy chọn)"
                                value={recipientName}
                                onChange={(e) => setRecipientName(e.target.value)}
                                style={{
                                    maxWidth: 300,
                                    height: 40,
                                    borderRadius: 20,
                                    textAlign: 'center',
                                    fontSize: 16
                                }}
                            />
                        </div>
                        <Button
                            type="primary"
                            size="large"
                            shape="round"
                            style={{
                                height: 60,
                                fontSize: 24,
                                background: '#ffd700',
                                borderColor: '#ffd700',
                                color: '#d32f2f',
                                fontWeight: 'bold',
                                minWidth: 200,
                                boxShadow: '0 4px 10px rgba(0,0,0,0.2)'
                            }}
                            onClick={handleOpen}
                        >
                            {code ? 'RÚT LÌ XÌ' : 'MỞ NGAY'}
                        </Button>
                        {data?.remaining !== undefined && (
                            <div style={{ marginTop: 10, color: 'rgba(255,255,255,0.8)' }}>
                                Còn lại: {data.remaining} bao
                            </div>
                        )}
                    </div>
                );

            case 'SUCCESS':
                return (
                    <div className="red-envelope-card" style={{ animation: 'popIn 0.5s ease' }}>
                        <div className="coin-decoration">ok</div>
                        <Title level={3} style={{ color: '#fff' }}>Chúc Mừng!</Title>
                        <div className="amount-text">
                            {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(redeemResult?.amount || 0)}
                        </div>
                        <Text className="wish-text">
                            {redeemResult?.wish || data?.wish}
                        </Text>
                    </div>
                );

            case 'REDEEMED_ALREADY':
                return (
                    <div style={{ padding: 40, textAlign: 'center' }}>
                        <Result
                            status="info"
                            title="Lì xì đã được nhận"
                            subTitle={data?.wish ? `Lời nhắn: ${data.wish}` : "Chúc bạn năm mới vui vẻ!"}
                        />
                    </div>
                );

            case 'EXPIRED':
                return (
                    <div style={{ padding: 40, textAlign: 'center' }}>
                        <Result
                            status="warning"
                            title="Lì xì đã hết hạn"
                        />
                    </div>
                );
            case 'EMPTY':
                return (
                    <div style={{ padding: 40, textAlign: 'center' }}>
                        <Result
                            status="info"
                            title="Hết lì xì rồi!"
                            subTitle="Rất tiếc, đợt lì xì này đã được nhận hết."
                        />
                    </div>
                );

            case 'ERROR':
            default:
                return (
                    <div style={{ padding: 40, textAlign: 'center' }}>
                        <Result
                            status="500"
                            title="Có lỗi xảy ra"
                            subTitle="Không thể tìm thấy thông tin lì xì hoặc đường dẫn không hợp lệ."
                        />
                    </div>
                );
        }
    };

    return (
        <div className="mobile-container" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            {renderContent()}
        </div>
    );
};

export default RedeemEnvelope;
