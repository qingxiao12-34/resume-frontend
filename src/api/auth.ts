import axios from 'axios'

export interface LoginUser {
  id?: number
  username: string
  role: 'HR' | 'BOSS'
  hrId?: number
  hrName?: string
}

export const login = (username: string, password: string) =>
  axios.post('/api/auth/login', { username, password }).then(r => r.data)

export const getToken = () => localStorage.getItem('token') || ''

export const getUser = (): LoginUser | null => {
  const raw = localStorage.getItem('user')
  if (!raw) return null
  try {
    return JSON.parse(raw) as LoginUser
  } catch {
    return null
  }
}

export const setAuth = (token: string, user: LoginUser) => {
  localStorage.setItem('token', token)
  localStorage.setItem('user', JSON.stringify(user))
}

export const clearAuth = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
}