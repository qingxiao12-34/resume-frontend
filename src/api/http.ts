import axios from 'axios'
import { getToken } from './auth'

const http = axios.create({
  baseURL: '/api'
})

http.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers = (config.headers || {}) as any
    ;(config.headers as any).Authorization = `Bearer ${token}`
  }
  return config
})

export default http