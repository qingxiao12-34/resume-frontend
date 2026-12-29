import axios from 'axios'

export interface WorkItem {
  startDate?: string
  endDate?: string
  company?: string
  position?: string
  description?: string
}

export interface ParseResult {
  fileName?: string
  name?: string | null
  phone?: string | null
  email?: string | null
  educations?: string[]
  works?: WorkItem[]
  rawText?: string
}

export interface ResumeEntity {
  id: number
  name?: string
  phone?: string
  email?: string
  education?: string
  workExperience?: string
  rawText?: string
  fileName?: string
  createdAt?: string
}

/** 上传简历并解析 */
export const parseResume = (file: File) => {
  const fd = new FormData()
  fd.append('file', file)
  return axios.post<ParseResult>('/api/resumes/parse', fd).then(r => r.data)
}

/** 保存校对后的简历 */
export const saveResume = (data: {
  name?: string
  phone?: string
  email?: string
  fileName?: string
  rawText?: string
  educations?: string[]
  works?: WorkItem[]
}) => axios.post<ResumeEntity>('/api/resumes', data).then(r => r.data)

/** 获取简历列表 */
export const listResumes = () =>
  axios.get<ResumeEntity[]>('/api/resumes').then(r => r.data)

/** 获取单个简历详情 */
export const getResume = (id: number) =>
  axios.get<ResumeEntity>(`/api/resumes/${id}`).then(r => r.data)

/** 安全解析数据库里的 JSON 字符串 */
export const parseJsonSafe = <T,>(str: string | undefined, fallback: T): T => {
  if (!str) return fallback
  try {
    return JSON.parse(str) as T
  } catch {
    return fallback
  }
}