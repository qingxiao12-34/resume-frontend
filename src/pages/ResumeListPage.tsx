import { useEffect, useState } from 'react'
import { Table, Card, Button, Tag, message } from 'antd'
import { useNavigate } from 'react-router-dom'
import { listResumes, parseJsonSafe } from '../api/resume'
import type { ResumeEntity } from '../api/resume'

export default function ResumeListPage() {
  const [data, setData] = useState<ResumeEntity[]>([])
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const load = async () => {
    setLoading(true)
    try {
      setData(await listResumes())
    } catch {
      message.error('加载简历列表失败，请确认后端已启动')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  return (
    <Card
      title="简历列表"
      style={{ margin: 24 }}
      extra={<Button onClick={load}>刷新</Button>}
    >
      <Table
        rowKey="id"
        loading={loading}
        dataSource={data}
        columns={[
          { title: 'ID', dataIndex: 'id', width: 70 },
          { title: '姓名', dataIndex: 'name', width: 100 },
          { title: '电话', dataIndex: 'phone', width: 140 },
          { title: '邮箱', dataIndex: 'email' },
          {
            title: '学历',
            dataIndex: 'education',
            render: (val: string) => {
              const list = parseJsonSafe<string[]>(val, [])
              if (!list.length) return '-'
              return <Tag color="blue">{list[0]}</Tag>
            }
          },
          { title: '文件名', dataIndex: 'fileName' },
          {
            title: '操作',
            width: 120,
            render: (_, record) => (
              <Button type="link" onClick={() => navigate(`/resumes/${record.id}`)}>
                查看详情
              </Button>
            )
          }
        ]}
      />
    </Card>
  )
}