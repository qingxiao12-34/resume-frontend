import { useEffect, useMemo, useState } from 'react'
import { Card, Radio, DatePicker, Statistic, Row, Col, message } from 'antd'
import dayjs from 'dayjs'
import { getHrStats } from '../api/stats'
import { getUser } from '../api/auth'
import EChart from '../components/EChart'

export default function HrDashboardPage() {
  const user = getUser()
  const hrId = user?.hrId || 1

  const [period, setPeriod] = useState('month')
  const [date, setDate] = useState(dayjs())
  const [stats, setStats] = useState<any>(null)

  const load = async () => {
    try {
      const dateStr = period === 'year'
        ? date.format('YYYY')
        : period === 'quarter'
          ? `${date.format('YYYY')}-Q${Math.ceil((date.month() + 1) / 3)}`
          : date.format('YYYY-MM')
      const data = await getHrStats(hrId, period, dateStr)
      if (data?.error) {
        message.error(data.error)
        return
      }
      setStats(data)
    } catch {
      message.error('加载 HR 数据失败')
    }
  }

  useEffect(() => {
    load()
  }, [period, date, hrId])

  const barOption = useMemo(() => ({
    title: { text: '核心指标(%)' },
    tooltip: {},
    xAxis: {
      type: 'category',
      data: ['入职率', '转正率', '离职率', '3个月转正率']
    },
    yAxis: { type: 'value', max: 100 },
    series: [{
      type: 'bar',
      barWidth: '40%',
      data: stats
        ? [stats.onboardRate, stats.probationRate, stats.resignRate, stats.threeMonthProbationRate]
        : [0, 0, 0, 0],
      itemStyle: { color: '#1677ff' }
    }]
  }), [stats]) as any

  const funnelOption = useMemo(() => {
    const f = stats?.funnel || {}
    const data = [
      { value: f.total || 0, name: '进入流程' },
      { value: f.firstPassed || 0, name: '初面通过' },
      { value: f.secondPassed || 0, name: '二面通过' },
      { value: f.offerAccepted || 0, name: '接受Offer' },
      { value: f.onboarded || 0, name: '已入职' },
      { value: f.probationPassed || 0, name: '已转正' }
    ]
    return {
      title: { text: '招聘转化漏斗' },
      tooltip: { trigger: 'item', formatter: '{b}: {c}' },
      series: [{
        type: 'funnel',
        left: '10%',
        width: '80%',
        label: { show: true, position: 'inside' },
        data
      }]
    }
  }, [stats]) as any

  return (
    <div style={{ margin: 24 }}>
      <Card title={`HR 数据看板（${user?.hrName || 'HR-' + hrId}）`}>
        <Row gutter={16} style={{ marginBottom: 16 }} align="middle">
          <Col>
            <Radio.Group value={period} onChange={e => setPeriod(e.target.value)}>
              <Radio.Button value="month">按月</Radio.Button>
              <Radio.Button value="quarter">按季</Radio.Button>
              <Radio.Button value="year">按年</Radio.Button>
            </Radio.Group>
          </Col>
          <Col>
            <DatePicker
              picker={period === 'year' ? 'year' : period === 'quarter' ? 'quarter' : 'month'}
              value={date}
              onChange={d => d && setDate(d)}
            />
          </Col>
        </Row>

        {stats && (
          <Row gutter={16}>
            <Col span={6}><Statistic title="候选人总数" value={stats.totalCandidates} /></Col>
            <Col span={6}><Statistic title="入职率" value={stats.onboardRate} suffix="%" /></Col>
            <Col span={6}><Statistic title="转正率" value={stats.probationRate} suffix="%" /></Col>
            <Col span={6}><Statistic title="离职率" value={stats.resignRate} suffix="%" /></Col>
            <Col span={6} style={{ marginTop: 16 }}>
              <Statistic title="3个月成功转正率" value={stats.threeMonthProbationRate} suffix="%" />
            </Col>
          </Row>
        )}
      </Card>

      <Row gutter={16} style={{ marginTop: 16 }}>
        <Col span={12}>
          <Card><EChart option={barOption} /></Card>
        </Col>
        <Col span={12}>
          <Card><EChart option={funnelOption} /></Card>
        </Col>
      </Row>
    </div>
  )
}