import { useState } from 'react'
import { Card, Form, Input, Button, message } from 'antd'
import { useNavigate } from 'react-router-dom'
import { login, setAuth } from '../api/auth'

export default function LoginPage() {
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const onFinish = async (values: any) => {
    setLoading(true)
    try {
      const data = await login(values.username, values.password)
      setAuth(data.token, data.user)
      message.success(`欢迎，${data.user.hrName || data.user.username}`)
      navigate(data.user.role === 'BOSS' ? '/boss-dashboard' : '/resumes')
    } catch (e: any) {
      message.error(e?.response?.data?.error || '登录失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card title="简历解析与招聘流程管理系统" style={{ maxWidth: 420, margin: '90px auto' }}>
      <Form layout="vertical" onFinish={onFinish}>
        <Form.Item label="用户名" name="username" rules={[{ required: true, message: '请输入用户名' }]}>
          <Input placeholder="hr1 / hr2 / boss" />
        </Form.Item>
        <Form.Item label="密码" name="password" rules={[{ required: true, message: '请输入密码' }]}>
          <Input.Password placeholder="默认 123456" />
        </Form.Item>
        <Button type="primary" htmlType="submit" loading={loading} block>
          登录
        </Button>
      </Form>
      <div style={{ marginTop: 12, color: '#999', fontSize: 12 }}>
        测试账号：hr1 / hr2 / boss，密码均为 123456
      </div>
    </Card>
  )
}