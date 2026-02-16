import React, { useState } from 'react';
import { Form, Input, Button, DatePicker, message, InputNumber, Space, Card, Typography } from 'antd';
import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const { Title } = Typography;

const CreateBatch = () => {
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const [form] = Form.useForm();

    const onFinish = async (values) => {
        setLoading(true);
        try {
            // Transform form data to match API
            // values.items is already [{ amount, count }]
            const payload = {
                title: values.title,
                wish: values.wish,
                expiresAt: values.expiresAt ? values.expiresAt.format() : null,
                items: values.items
            };

            // Call API (Assumes proxy or full URL)
            const response = await axios.post('/api/batches', payload); // We will setup proxy later
            message.success('Tạo đợt lì xì thành công!');
            navigate(`/admin/batch/${response.data.id}`);
        } catch (error) {
            console.error(error);
            message.error('Có lỗi xảy ra, vui lòng thử lại.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
            <Title level={2}>Tạo đợt Lì Xì</Title>
            <Form
                form={form}
                layout="vertical"
                onFinish={onFinish}
                initialValues={{ items: [{ amount: 10000, count: 1 }] }}
            >
                <Form.Item name="title" label="Tên đợt (VD: Lì xì team Dev)" rules={[{ required: true }]}>
                    <Input placeholder="Nhập tên đợt lì xì" />
                </Form.Item>

                <Form.Item name="wish" label="Lời chúc (mặc định cho tất cả)">
                    <Input.TextArea placeholder="Nhập lời chúc..." rows={2} />
                </Form.Item>

                <Form.Item name="expiresAt" label="Hạn sử dụng">
                    <DatePicker showTime style={{ width: '100%' }} />
                </Form.Item>

                <Card title="Phân bổ mệnh giá" size="small" style={{ marginBottom: 24 }}>
                    <Form.List name="items">
                        {(fields, { add, remove }) => (
                            <>
                                {fields.map(({ key, name, ...restField }) => (
                                    <Space key={key} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                                        <Form.Item
                                            {...restField}
                                            name={[name, 'amount']}
                                            rules={[{ required: true, message: 'Nhập mệnh giá' }]}
                                        >
                                            <InputNumber
                                                formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                                parser={value => value.replace(/\$\s?|(,*)/g, '')}
                                                placeholder="Mệnh giá (VNĐ)"
                                                style={{ width: 150 }}
                                                addonAfter="đ"
                                            />
                                        </Form.Item>
                                        <Form.Item
                                            {...restField}
                                            name={[name, 'count']}
                                            rules={[{ required: true, message: 'Nhập số lượng' }]}
                                        >
                                            <InputNumber placeholder="Số lượng" min={1} />
                                        </Form.Item>
                                        <MinusCircleOutlined onClick={() => remove(name)} />
                                    </Space>
                                ))}
                                <Form.Item>
                                    <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                                        Thêm mệnh giá
                                    </Button>
                                </Form.Item>
                            </>
                        )}
                    </Form.List>
                </Card>

                <Form.Item>
                    <Button type="primary" htmlType="submit" size="large" loading={loading} block>
                        Tạo Lì Xì
                    </Button>
                </Form.Item>
            </Form>
        </div>
    );
};

export default CreateBatch;
