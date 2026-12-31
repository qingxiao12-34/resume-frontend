import { useState } from 'react'
import {
    Upload, Button, Form, Input, Card, message, Row, Col, Spin, Typography
} from 'antd'
import { UploadOutlined, PlusOutlined } from '@ant-design/icons'
import { parseResume, saveResume, type ParseResult } from '../api/resume'
import { useNavigate } from 'react-router-dom'

export default function UploadPage() {
    const [form] = Form.useForm()
    const [loading, setLoading] = useState(false)
    const [saving, setSaving] = useState(false)
    const [parsed, setParsed] = useState<ParseResult | null>(null)
    const navigate = useNavigate()

    const handleUpload = async (file: File) => {
        setLoading(true)
        try {
            const data = await parseResume(file)
            setParsed(data)
            form.setFieldsValue({
                name: data.name || '',
                phone: data.phone || '',
                email: data.email || '',
                educations: data.educations || [],
                works: data.works || []
            })
            message.success('解析完成，请校对后保存')
        } catch (e: any) {
            message.error(e?.response?.data?.error || '解析失败，请检查后端是否启动')
        } finally {
            setLoading(false)
        }
    }

    const handleSave = async () => {
        const values = await form.validateFields()
        if (!parsed) return
        setSaving(true)
        try {
            await saveResume({
                fileName: parsed.fileName,
                storedFileName: parsed.storedFileName,
                filePath: parsed.filePath,
                rawText: parsed.rawText,
                name: values.name,
                phone: values.phone,
                email: values.email,
                educations: (values.educations || []).filter(Boolean),
                works: values.works || []
            })
            message.success('保存成功，已写入数据库')
            setTimeout(() => navigate('/resumes'), 600)
        } catch (e: any) {
            message.error(e?.response?.data?.error || '保存失败')
        } finally {
            setSaving(false)
        }
    }

    return (
        <div style={{ maxWidth: 960, margin: '24px auto' }}>
            <Card title="步骤 1：上传简历并解析">
                <Upload
                    accept=".pdf,.doc,.docx"
                    showUploadList={false}
                    beforeUpload={(file) => {
                        handleUpload(file)
                        return false
                    }}
                >
                    <Button type="primary" icon={<UploadOutlined />} loading={loading}>
                        选择简历文件（PDF / DOCX）
                    </Button>
                </Upload>
                <Typography.Text type="secondary" style={{ display: 'block', marginTop: 8 }}>
                    上传后会自动提取姓名、电话、邮箱、学历、工作经历
                </Typography.Text>
            </Card>

            {loading && (
                <Card style={{ marginTop: 24, textAlign: 'center' }}>
                    <Spin tip="正在解析简历..." />
                </Card>
            )}

            {parsed && (
                <Card
                    title="步骤 2：校对并完善简历信息"
                    style={{ marginTop: 24 }}
                    extra={
                        <Button type="primary" loading={saving} onClick={handleSave}>
                            保存简历
                        </Button>
                    }
                >
                    <Form form={form} layout="vertical">
                        <Row gutter={16}>
                            <Col span={8}>
                                <Form.Item label="姓名" name="name">
                                    <Input placeholder="姓名" />
                                </Form.Item>
                            </Col>
                            <Col span={8}>
                                <Form.Item label="电话" name="phone">
                                    <Input placeholder="手机号" />
                                </Form.Item>
                            </Col>
                            <Col span={8}>
                                <Form.Item label="邮箱" name="email">
                                    <Input placeholder="邮箱" />
                                </Form.Item>
                            </Col>
                        </Row>

                        <Form.Item label="教育经历">
                            <Form.List name="educations">
                                {(fields, { add, remove }) => (
                                    <>
                                        {fields.map((field) => (
                                            <div key={field.key} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                                                <Form.Item {...field} style={{ flex: 1, marginBottom: 0 }}>
                                                    <Input placeholder="例如：2015.09 - 2019.06 浙江大学 计算机科学与技术 本科" />
                                                </Form.Item>
                                                <Button danger onClick={() => remove(field.name)}>
                                                    删除
                                                </Button>
                                            </div>
                                        ))}
                                        <Button type="dashed" icon={<PlusOutlined />} onClick={() => add()} block>
                                            添加教育经历
                                        </Button>
                                    </>
                                )}
                            </Form.List>
                        </Form.Item>

                        <Form.Item label="工作经历">
                            <Form.List name="works">
                                {(fields, { add, remove }) => (
                                    <>
                                        {fields.map(({ key, name, ...restField }) => (
                                            <Card
                                                key={key}
                                                size="small"
                                                style={{ marginBottom: 12 }}
                                                extra={
                                                    <Button type="link" danger onClick={() => remove(name)}>
                                                        删除
                                                    </Button>
                                                }
                                            >
                                                <Row gutter={8}>
                                                    <Col span={12}>
                                                        <Form.Item {...restField} label="公司" name={[name, 'company']}>
                                                            <Input />
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={12}>
                                                        <Form.Item {...restField} label="职位" name={[name, 'position']}>
                                                            <Input />
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={12}>
                                                        <Form.Item {...restField} label="开始时间" name={[name, 'startDate']}>
                                                            <Input placeholder="2021.07" />
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={12}>
                                                        <Form.Item {...restField} label="结束时间" name={[name, 'endDate']}>
                                                            <Input placeholder="至今" />
                                                        </Form.Item>
                                                    </Col>
                                                    <Col span={24}>
                                                        <Form.Item {...restField} label="工作描述" name={[name, 'description']}>
                                                            <Input.TextArea rows={3} />
                                                        </Form.Item>
                                                    </Col>
                                                </Row>
                                            </Card>
                                        ))}
                                        <Button
                                            type="dashed"
                                            icon={<PlusOutlined />}
                                            onClick={() =>
                                                add({
                                                    company: '',
                                                    position: '',
                                                    startDate: '',
                                                    endDate: '',
                                                    description: ''
                                                })
                                            }
                                            block
                                        >
                                            添加工作经历
                                        </Button>
                                    </>
                                )}
                            </Form.List>
                        </Form.Item>

                        <Typography.Text type="secondary">
                            原始文件名：{parsed.fileName}
                        </Typography.Text>
                    </Form>
                </Card>
            )}
        </div>
    )
}