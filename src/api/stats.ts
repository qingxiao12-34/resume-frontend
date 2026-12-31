import http from './http'

export const getHrStats = (hrId: number, period: string, date: string) =>
  http.get(`/stats/hr/${hrId}`, { params: { period, date } }).then(r => r.data)

export const getBossStats = (period: string, date: string) =>
  http.get('/stats/boss', { params: { period, date } }).then(r => r.data)