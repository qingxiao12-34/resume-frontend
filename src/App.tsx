import { Layout, Menu, Button } from 'antd'
import {
  BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate
} from 'react-router-dom'
import UploadPage from './pages/UploadPage'
import ResumeListPage from './pages/ResumeListPage'
import ResumeDetailPage from './pages/ResumeDetailPage'
import HrDashboardPage from './pages/HrDashboardPage'
import BossDashboardPage from './pages/BossDashboardPage'
import LoginPage from './pages/LoginPage'
import { getUser, clearAuth } from './api/auth'

const { Sider, Header, Content } = Layout

function AppInner() {
  const location = useLocation()
  const navigate = useNavigate()
  const user = getUser()

  if (!user) {
    return (
      <Routes>
        <Route path="*" element={<LoginPage />} />
      </Routes>
    )
  }

  const isBoss = user.role === 'BOSS'

  let selectedKey = '/upload'
  if (location.pathname.startsWith('/resumes')) selectedKey = '/resumes'
  else if (location.pathname.startsWith('/hr-dashboard')) selectedKey = '/hr-dashboard'
  else if (location.pathname.startsWith('/boss-dashboard')) selectedKey = '/boss-dashboard'

  const menuItems = [
    ...(isBoss ? [] : [{ key: '/upload', label: '上传解析' }]),
    { key: '/resumes', label: '简历列表' },
    ...(isBoss
      ? [{ key: '/boss-dashboard', label: '老板看板' }]
      : [{ key: '/hr-dashboard', label: 'HR 看板' }])
  ]

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* 左侧导航栏 */}
      <Sider width={240} theme="dark">
        <div
          style={{
            color: '#fff',
            fontSize: 15,
            fontWeight: 600,
            textAlign: 'center',
            lineHeight: '64px',
            height: 64,
            padding: '0 8px',
            whiteSpace: 'nowrap'
          }}
        >
          简历解析与招聘流程管理系统
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>

      {/* 右侧主体 */}
      <Layout>
        <Header
          style={{
            background: '#fff',
            padding: '0 24px',
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            borderBottom: '1px solid #f0f0f0'
          }}
        >
          <span style={{ marginRight: 16 }}>
            {user.hrName || user.username}（{user.role}）
          </span>
          <Button
            size="small"
            onClick={() => {
              clearAuth()
              window.location.href = '/'
            }}
          >
            退出
          </Button>
        </Header>

        <Content>
          <Routes>
            <Route
              path="/"
              element={<Navigate to={isBoss ? '/boss-dashboard' : '/resumes'} replace />}
            />
            <Route path="/upload" element={<UploadPage />} />
            <Route path="/resumes" element={<ResumeListPage />} />
            <Route path="/resumes/:id" element={<ResumeDetailPage />} />
            <Route
              path="/hr-dashboard"
              element={isBoss ? <Navigate to="/boss-dashboard" replace /> : <HrDashboardPage />}
            />
            <Route
              path="/boss-dashboard"
              element={isBoss ? <BossDashboardPage /> : <Navigate to="/hr-dashboard" replace />}
            />
            <Route
              path="*"
              element={<Navigate to={isBoss ? '/boss-dashboard' : '/resumes'} replace />}
            />
          </Routes>
        </Content>
      </Layout>
    </Layout>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppInner />
    </BrowserRouter>
  )
}