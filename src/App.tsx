import { Layout, Menu } from 'antd'
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom'
import UploadPage from './pages/UploadPage'
import ResumeListPage from './pages/ResumeListPage'
import ResumeDetailPage from './pages/ResumeDetailPage'
import HrDashboardPage from './pages/HrDashboardPage'
import BossDashboardPage from './pages/BossDashboardPage'

const { Header, Content } = Layout

function AppInner() {
  const location = useLocation()
  const navigate = useNavigate()

  let selectedKey = '/upload'
  if (location.pathname.startsWith('/resumes')) selectedKey = '/resumes'
  else if (location.pathname.startsWith('/hr-dashboard')) selectedKey = '/hr-dashboard'
  else if (location.pathname.startsWith('/boss-dashboard')) selectedKey = '/boss-dashboard'

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ display: 'flex', alignItems: 'center' }}>
        <div style={{ color: '#fff', fontSize: 18, marginRight: 32 }}>
          简历解析与招聘流程管理系统
        </div>
        <Menu
          theme="dark"
          mode="horizontal"
          selectedKeys={[selectedKey]}
          items={[
            { key: '/upload', label: '上传解析' },
            { key: '/resumes', label: '简历列表' },
            { key: '/hr-dashboard', label: 'HR 看板' },
            { key: '/boss-dashboard', label: '老板看板' }
          ]}
          onClick={({ key }) => navigate(key)}
          style={{ flex: 1, minWidth: 0 }}
        />
      </Header>
      <Content>
        <Routes>
          <Route path="/" element={<Navigate to="/upload" replace />} />
          <Route path="/upload" element={<UploadPage />} />
          <Route path="/resumes" element={<ResumeListPage />} />
          <Route path="/resumes/:id" element={<ResumeDetailPage />} />
          <Route path="/hr-dashboard" element={<HrDashboardPage />} />
          <Route path="/boss-dashboard" element={<BossDashboardPage />} />
          <Route path="*" element={<Navigate to="/upload" replace />} />
        </Routes>
      </Content>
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