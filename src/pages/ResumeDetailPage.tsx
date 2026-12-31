import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Card, Descriptions, List, Button, Typography, Spin, message,
  Form, DatePicker, Select, Input, Row, Col
} from 'antd'
import dayjs from 'dayjs'
import { getResume, parseJsonSafe } from '../api/resume'
import type { ResumeEntity, WorkItem } from '../api/resume'
import { getProcess, saveProcess } from '../api/process'
import type { CandidateProcess } from '../api/process'
import { getUser } from '../api/auth'

const DATE_FIELDS = [
  'firstInterviewTime',
  'secondInterviewTime',
  'onboardDate',
  'probationEndDate',
  'resignDate'
] as const

export default function ResumeDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const resumeId = Number(id)
  const [form] = Form.useForm()
  const [resume, setResume] = useState<ResumeEntity | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!resumeId) return
    setLoading(true)

    Promise.all([getResume(resumeId), getProcess(resumeId)])
      .then(([resumeData, processData]) => {
        setResume(resumeData)
        const loginUser = getUser();
        const formValues: any = { ...processData };
        if(loginUser?.role === 'HR') {
            formValues.hrId = loginUser.hrId;
            formValues.hrName = loginUser.hrName;
        }
        DATE_FIELDS.forEach((key) => {
          const val = (processData as any)[key]
          formValues[key] = val ? dayjs(val) : undefined
        })
        form.setFieldsValue(formValues)
      })
      .catch(() => message.error('加载数据失败，请确认后端已启动'))
      .finally(() => setLoading(false))
  }, [resumeId, form])

  const onSave = async () => {
    const values = await form.validateFields()
    const payload: any = { ...values }

    DATE_FIELDS.forEach((key) => {
      const val = payload[key]
      payload[key] = val?.format ? val.format('YYYY-MM-DD') : val || null
    })

    setSaving(true)
    try {
      await saveProcess(resumeId, payload)
      message.success('招聘流程信息已保存')
    } catch {
      message.error('保存失败')
    } finally {
      setSaving(false)
    }
  }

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

      <Card
        title="招聘流程跟踪"
        style={{ marginTop: 16 }}
        extra={
          <Button type="primary" loading={saving} onClick={onSave}>
            保存流程信息
          </Button>
        }
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="负责 HR" name="hrName">
                <Input placeholder="例如：张HR" disabled={getUser()?.role === 'HR'}/>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="HR ID" name="hrId">
                <Input type="number" placeholder="默认 1" disabled={getUser()?.role === 'HR'} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="初面时间" name="firstInterviewTime">
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="初面结果" name="firstInterviewResult">
                <Select
                  allowClear
                  options={[
                    { value: '通过', label: '通过' },
                    { value: '不通过', label: '不通过' },
                    { value: '待定', label: '待定' }
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item label="初面评价" name="firstInterviewComment">
            <Input.TextArea rows={2} placeholder="填写初面评价" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="二面时间" name="secondInterviewTime">
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="二面结果" name="secondInterviewResult">
                <Select
                  allowClear
                  options={[
                    { value: '通过', label: '通过' },
                    { value: '不通过', label: '不通过' },
                    { value: '待定', label: '待定' }
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item label="二面评价" name="secondInterviewComment">
            <Input.TextArea rows={2} placeholder="填写二面评价" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="是否接受 Offer" name="offerStatus">
                <Select
                  allowClear
                  options={[
                    { value: 'PENDING', label: '待定' },
                    { value: 'SENT', label: '已发 Offer' },
                    { value: 'ACCEPTED', label: '接受 Offer' },
                    { value: 'REJECTED', label: '拒绝 Offer' }
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="是否顺利入职" name="onboardStatus">
                <Select
                  allowClear
                  options={[
                    { value: 'NOT_ONBOARDED', label: '未入职' },
                    { value: 'ONBOARDED', label: '已入职' }
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="入职日期" name="onboardDate">
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="三个月是否成功转正" name="probationStatus">
                <Select
                  allowClear
                  options={[
                    { value: 'IN_PROBATION', label: '试用期中' },
                    { value: 'PASSED', label: '已转正' },
                    { value: 'FAILED', label: '未通过' }
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="转正日期" name="probationEndDate">
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="离职日期" name="resignDate">
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
        </Form>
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