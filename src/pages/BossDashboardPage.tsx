import { useEffect, useState } from 'react'
import { Card, Radio, DatePicker, Statistic, Row, Col, Table, message } from 'antd'
import dayjs from 'dayjs'
import { getBossStats } from '../api/stats'

export default function BossDashboardPage() {
  const [period, setPeriod] = useState('month')
  const [date, setDate] = useState(dayjs())
  const [data, setData] = useState<any>(null)

  const load = async () => {
    try {
      const dateStr = period === 'year'
        ? date.format('YYYY')
        : period === 'quarter'
          ? `${date.format('YYYY')}-Q${Math.ceil((date.month() + 1) / 3)}`
          : date.format('YYYY-MM')
      setData(await getBossStats(period, dateStr))
    } catch {
      message.error('加载老板看板失败')
    }
  }

  useEffect(() => { load() }, [period, date])

  return (
    <div style={{ margin: 24 }}>
      <Card title="老板看板">
        <Row gutter={16} style={{ marginBottom: 16 }}>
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

        {data?.summary && (
          <Row gutter={16}>
            <Col span={6}><Statistic title="全公司候选人" value={data.summary.totalCandidates} /></Col>
            <Col span={6}><Statistic title="全公司入职率" value={data.summary.onboardRate} suffix="%" /></Col>
            <Col span={6}><Statistic title="全公司转正率" value={data.summary.probationRate} suffix="%" /></Col>
            <Col span={6}><Statistic title="全公司离职率" value={data.summary.resignRate} suffix="%" /></Col>
          </Row>
        )}
      </Card>

      <Card title="各 HR 数据对比" style={{ marginTop: 16 }}>
        <Table
          rowKey="hrId"
          dataSource={data?.hrList || []}
          columns={[
            { title: 'HR ID', dataIndex: 'hrId' },
            { title: 'HR 姓名', dataIndex: 'hrName' },
            { title: '候选人总数', dataIndex: 'totalCandidates' },
            { title: '入职率(%)', dataIndex: 'onboardRate' },
            { title: '转正率(%)', dataIndex: 'probationRate' },
            { title: '离职率(%)', dataIndex: 'resignRate' },
            { title: '3个月转正率(%)', dataIndex: 'threeMonthProbationRate' }
          ]}
        />
      </Card>
    </div>
  )
}