import { useEffect, useRef } from 'react'
import * as echarts from 'echarts'

export default function EChart({
  option,
  height = 320
}: {
  option: echarts.EChartsOption
  height?: number
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!ref.current) return
    const chart = echarts.getInstanceByDom(ref.current) || echarts.init(ref.current)
    chart.setOption(option, true)

    const resize = () => chart.resize()
    window.addEventListener('resize', resize)
    return () => {
      window.removeEventListener('resize', resize)
    }
  }, [option])

  return <div ref={ref} style={{ width: '100%', height }} />
}