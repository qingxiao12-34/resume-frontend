import { useEffect, useState } from 'react'
import { Table, Card, Button, Tag, message, Input, Popconfirm, Space } from 'antd'
import { useNavigate } from 'react-router-dom'
import { listResumes, deleteResume, parseJsonSafe } from '../api/resume'
import type { ResumeEntity } from '../api/resume'

export default function ResumeListPage() {
  const [data, setData] = useState<ResumeEntity[]>([])
  const [loading, setLoading] = useState(false)
  const [keyword, setKeyword] = useState('')
  const navigate = useNavigate()

  const load = async (kw = keyword) => {
    setLoading(true)
    try {
      setData(await listResumes(kw))
    } catch {
      message.error('加载简历列表失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load('')
  }, [])

  const onDelete = async (id: number) => {
    await deleteResume(id)
    message.success('已删除')
    load()
  }

  return (
    <Card
      title="简历列表"
      style={{ margin: 24 }}
      extra={
        <Space>
          <Input.Search
            placeholder="按姓名 / 电话 / 邮箱搜索"
            allowClear
            value={keyword}
            onChange={e => setKeyword(e.target.value)}
            onSearch={v => load(v)}
            style={{ width: 260 }}
          />
          <Button onClick={() => load()}>刷新</Button>
        </Space>
      }
    >
      <Table
        rowKey="id"
        loading={loading}
        dataSource={data}
        scroll={{ x: 1100 }}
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
            width: 170,
            render: (_, record) => (
              <Space>
                <Button type="link" onClick={() => navigate(`/resumes/${record.id}`)}>
                  查看详情
                </Button>
                <Popconfirm title="确定删除这份简历？" onConfirm={() => onDelete(record.id)}>
                  <Button type="link" danger>
                    删除
                  </Button>
                </Popconfirm>
              </Space>
            )
          }
        ]}
      />
    </Card>
  )
}