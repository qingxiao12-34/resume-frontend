import { useEffect, useState } from 'react'
import { Card, Radio, DatePicker, InputNumber, Statistic, Row, Col, message } from 'antd'
import dayjs from 'dayjs'
import { getHrStats } from '../api/stats'

export default function HrDashboardPage() {
  const [period, setPeriod] = useState('month')
  const [date, setDate] = useState(dayjs())
  const [hrId, setHrId] = useState(1)
  const [stats, setStats] = useState<any>(null)

  const load = async () => {
    try {
      const dateStr = period === 'year'
        ? date.format('YYYY')
        : period === 'quarter'
          ? `${date.format('YYYY')}-Q${Math.ceil((date.month() + 1) / 3)}`
          : date.format('YYYY-MM')
      const data = await getHrStats(hrId, period, dateStr)
      setStats(data)
    } catch {
      message.error('加载 HR 数据失败')
    }
  }

  useEffect(() => { load() }, [period, date, hrId])

  return (
    <Card title="HR 数据看板" style={{ margin: 24 }}>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col>
          <span>HR ID：</span>
          <InputNumber min={1} value={hrId} onChange={v => setHrId(v || 1)} />
        </Col>
        <Col>
          <Radio.Group value={period} onChange={e => setPeriod(e.target.value)}>
            <Radio.Button value="month">按月</Radio.Button>
            <Radio.Button value="quarter">按季</Radio.Button>
            <Radio.Button value="year">按年</Radio.Button>
          </Radio.Group>
        </Col>
        <Col>
          <DatePicker picker={period === 'year' ? 'year' : period === 'quarter' ? 'quarter' : 'month'} value={date} onChange={d => d && setDate(d)} />
        </Col>
      </Row>

      {stats && (
        <Row gutter={16}>
          <Col span={6}><Statistic title="候选人总数" value={stats.totalCandidates} /></Col>
          <Col span={6}><Statistic title="入职率" value={stats.onboardRate} suffix="%" /></Col>
          <Col span={6}><Statistic title="转正率" value={stats.probationRate} suffix="%" /></Col>
          <Col span={6}><Statistic title="离职率" value={stats.resignRate} suffix="%" /></Col>
          <Col span={6} style={{ marginTop: 16 }}><Statistic title="3个月成功转正率" value={stats.threeMonthProbationRate} suffix="%" /></Col>
        </Row>
      )}
    </Card>
  )
}