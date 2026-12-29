import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, Descriptions, List, Button, Typography, Spin, message, Tag } from 'antd'
import {
  getResume, parseJsonSafe, ResumeEntity, WorkItem
} from '../api/resume'

export default function ResumeDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [resume, setResume] = useState<ResumeEntity | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    getResume(Number(id))
      .then(setResume)
      .catch(() => message.error('加载详情失败'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <Spin style={{ display: 'block', margin: 48 }} />

  if (!resume) return <div style={{ margin: 24 }}>未找到该简历</div>

  const educations = parseJsonSafe<string[]>(resume.education, [])
  const works = parseJsonSafe<WorkItem[]>(resume.workExperience, [])

  return (
    <div style={{ margin: 24 }}>
      <Button onClick={() => navigate('/resumes')} style={{ marginBottom: 16 }}>
        返回列表
      </Button>

      <Card title="基本信息">
        <Descriptions column={2} bordered>
          <Descriptions.Item label="姓名">{resume.name || '-'}</Descriptions.Item>
          <Descriptions.Item label="电话">{resume.phone || '-'}</Descriptions.Item>
          <Descriptions.Item label="邮箱">{resume.email || '-'}</Descriptions.Item>
          <Descriptions.Item label="原始文件">{resume.fileName || '-'}</Descriptions.Item>
        </Descriptions>
      </Card>

      <Card title="教育经历" style={{ marginTop: 16 }}>
        <List
          dataSource={educations}
          locale={{ emptyText: '暂无教育经历' }}
          renderItem={(item) => <List.Item>{item}</List.Item>}
        />
      </Card>

      <Card title="工作经历" style={{ marginTop: 16 }}>
        <List
          dataSource={works}
          locale={{ emptyText: '暂无工作经历' }}
          renderItem={(item) => (
            <List.Item>
              <div style={{ width: '100%' }}>
                <div style={{ fontWeight: 600 }}>
                  {item.company} {item.position && `· ${item.position}`}
                </div>
                <div style={{ color: '#666', margin: '4px 0' }}>
                  {item.startDate} - {item.endDate}
                </div>
                <div style={{ whiteSpace: 'pre-wrap' }}>{item.description}</div>
              </div>
            </List.Item>
          )}
        />
      </Card>

      <Card title="解析原文" style={{ marginTop: 16 }}>
        <Typography.Paragraph
          style={{ whiteSpace: 'pre-wrap', maxHeight: 300, overflow: 'auto' }}
        >
          {resume.rawText || '无原文'}
        </Typography.Paragraph>
      </Card>
    </div>
  )
}