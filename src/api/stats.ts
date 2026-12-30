import axios from 'axios'

export const getHrStats = (hrId: number, period: string, date: string) =>
  axios.get(`/api/stats/hr/${hrId}`, { params: { period, date } }).then(r => r.data)

export const getBossStats = (period: string, date: string) =>
  axios.get('/api/stats/boss', { params: { period, date } }).then(r => r.data)