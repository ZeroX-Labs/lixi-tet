import React from 'react';
import { Button, Typography, Space } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const { Title, Paragraph } = Typography;

const Home = () => {
    const navigate = useNavigate();

    return (
        <div style={{ textAlign: 'center', padding: '50px 0' }}>
            <Title style={{ color: '#d32f2f' }}>Mừng Xuân 2026 🧧</Title>
            <Paragraph style={{ fontSize: '18px' }}>
                Tạo và gửi lì xì may mắn đến bạn bè, người thân ngay!
            </Paragraph>
            <Space size="large">
                <Button
                    type="primary"
                    size="large"
                    icon={<PlusOutlined />}
                    onClick={() => navigate('/create')}
                >
                    Tạo đợt Lì Xì mới
                </Button>
            </Space>
        </div>
    );
};

export default Home;
