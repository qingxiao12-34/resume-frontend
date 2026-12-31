import { useEffect, useMemo, useState } from 'react'
import { Card, Radio, DatePicker, Statistic, Row, Col, Table, message } from 'antd'
import dayjs from 'dayjs'
import { getBossStats } from '../api/stats'
import EChart from '../components/EChart'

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
      const res = await getBossStats(period, dateStr)
      if (res?.error) {
        message.error(res.error)
        return
      }
      setData(res)
    } catch {
      message.error('加载老板看板失败')
    }
  }

  useEffect(() => {
    load()
  }, [period, date])

  const hrBarOption = useMemo(() => {
    const list = data?.hrList || []
    return {
      color: ['#1677ff', '#52c41a', '#fa8c16', '#eb2f96'],
      title: {
        text: '各 HR 指标对比(%)',
        left: 'center',
        top: 8,
        textStyle: { fontSize: 15, fontWeight: 600, color: '#1f1f1f' }
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        valueFormatter: (v: any) => `${v}%`
      },
      legend: {
        top: 40,
        itemWidth: 12,
        itemHeight: 12,
        itemGap: 18,
        textStyle: { color: '#595959', fontSize: 12 }
      },
      grid: {
        top: 82,
        left: 16,
        right: 24,
        bottom: 16,
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: list.map((x: any) => x.hrName || `HR-${x.hrId}`),
        axisTick: { show: false },
        axisLine: { lineStyle: { color: '#d9d9d9' } },
        axisLabel: { color: '#595959', fontSize: 12 }
      },
      yAxis: {
        type: 'value',
        max: 100,
        axisLabel: { formatter: '{value}%', color: '#8c8c8c' },
        splitLine: { lineStyle: { type: 'dashed', color: '#f0f0f0' } }
      },
      series: [
        {
          name: '入职率',
          type: 'bar',
          barMaxWidth: 26,
          itemStyle: { borderRadius: [4, 4, 0, 0] },
          label: { show: true, position: 'top', formatter: '{c}%', fontSize: 11 },
          data: list.map((x: any) => x.onboardRate)
        },
        {
          name: '转正率',
          type: 'bar',
          barMaxWidth: 26,
          itemStyle: { borderRadius: [4, 4, 0, 0] },
          label: { show: true, position: 'top', formatter: '{c}%', fontSize: 11 },
          data: list.map((x: any) => x.probationRate)
        },
        {
          name: '离职率',
          type: 'bar',
          barMaxWidth: 26,
          itemStyle: { borderRadius: [4, 4, 0, 0] },
          label: { show: true, position: 'top', formatter: '{c}%', fontSize: 11 },
          data: list.map((x: any) => x.resignRate)
        },
        {
          name: '3个月转正率',
          type: 'bar',
          barMaxWidth: 26,
          itemStyle: { borderRadius: [4, 4, 0, 0] },
          label: { show: true, position: 'top', formatter: '{c}%', fontSize: 11 },
          data: list.map((x: any) => x.threeMonthProbationRate)
        }
      ]
    }
  }, [data]) as any

  const funnelOption = useMemo(() => {
    const f = data?.summary?.funnel || {}
    return {
      color: ['#1677ff', '#4096ff', '#69b1ff', '#91caff', '#52c41a', '#faad14'],
      title: {
        text: '全公司招聘转化漏斗',
        left: 'center',
        top: 8,
        textStyle: { fontSize: 15, fontWeight: 600, color: '#1f1f1f' }
      },
      tooltip: { trigger: 'item', formatter: '{b}: {c} 人' },
      series: [
        {
          type: 'funnel',
          top: 50,
          bottom: 20,
          left: '12%',
          width: '76%',
          minSize: '28%',
          gap: 3,
          sort: 'descending',
          label: {
            show: true,
            position: 'inside',
            formatter: '{b}  {c}',
            color: '#fff',
            fontSize: 12
          },
          itemStyle: {
            borderColor: '#fff',
            borderWidth: 1,
            borderRadius: 4
          },
          data: [
            { value: f.total || 0, name: '进入流程' },
            { value: f.firstPassed || 0, name: '初面通过' },
            { value: f.secondPassed || 0, name: '二面通过' },
            { value: f.offerAccepted || 0, name: '接受Offer' },
            { value: f.onboarded || 0, name: '已入职' },
            { value: f.probationPassed || 0, name: '已转正' }
          ]
        }
      ]
    }
  }, [data]) as any

  return (
    <div style={{ margin: 24 }}>
      <Card title="老板看板">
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

        {data?.summary && (
          <Row gutter={16}>
            <Col span={6}><Statistic title="全公司候选人" value={data.summary.totalCandidates} /></Col>
            <Col span={6}><Statistic title="全公司入职率" value={data.summary.onboardRate} suffix="%" /></Col>
            <Col span={6}><Statistic title="全公司转正率" value={data.summary.probationRate} suffix="%" /></Col>
            <Col span={6}><Statistic title="全公司离职率" value={data.summary.resignRate} suffix="%" /></Col>
          </Row>
        )}
      </Card>

      <Row gutter={16} style={{ marginTop: 16 }}>
        <Col span={14}>
          <Card><EChart option={hrBarOption} height={360} /></Card>
        </Col>
        <Col span={10}>
          <Card><EChart option={funnelOption} height={360} /></Card>
        </Col>
      </Row>

      <Card title="各 HR 数据明细" style={{ marginTop: 16 }}>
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