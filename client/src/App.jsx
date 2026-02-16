import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { ConfigProvider, Layout, Menu } from 'antd';
import CreateBatch from './pages/CreateBatch';
import AdminDashboard from './pages/AdminDashboard';
import RedeemEnvelope from './pages/RedeemEnvelope';
import Home from './pages/Home';

const { Header, Content, Footer } = Layout;

function App() {
    return (
        <ConfigProvider
            theme={{
                token: {
                    colorPrimary: '#d32f2f',
                },
            }}
        >
            <Router>
                <Routes>
                    {/* Public / Redeem Routes - No Layout or Minimal Layout */}
                    <Route path="/e/:token" element={<RedeemEnvelope />} />
                    <Route path="/b/:code" element={<RedeemEnvelope />} />

                    {/* Admin / Creator Routes */}
                    <Route path="/*" element={
                        <Layout className="layout" style={{ minHeight: '100vh' }}>
                            <Header style={{ display: 'flex', alignItems: 'center', background: '#fff', borderBottom: '1px solid #f0f0f0' }}>
                                <div className="logo" style={{ marginRight: '40px', fontWeight: 'bold', fontSize: '20px', color: '#d32f2f' }}>
                                    🧧 TetLiXi
                                </div>
                                <Menu
                                    theme="light"
                                    mode="horizontal"
                                    defaultSelectedKeys={['1']}
                                    items={[
                                        { key: '1', label: <Link to="/">Home</Link> },
                                        { key: '2', label: <Link to="/create">New Batch</Link> },
                                    ]}
                                    style={{ flex: 1, borderBottom: 'none' }}
                                />
                            </Header>
                            <Content style={{ padding: '0 24px', marginTop: 24 }}>
                                <div className="site-layout-content" style={{ background: '#fff', padding: 24, minHeight: 380, borderRadius: 8 }}>
                                    <Routes>
                                        <Route path="/" element={<Home />} />
                                        <Route path="/create" element={<CreateBatch />} />
                                        <Route path="/admin/batch/:id" element={<AdminDashboard />} />
                                    </Routes>
                                </div>
                            </Content>
                            <Footer style={{ textAlign: 'center' }}>Tet Li Xi ©2026 Created with Ant Desgin</Footer>
                        </Layout>
                    } />
                </Routes>
            </Router>
        </ConfigProvider>
    );
}

export default App;
