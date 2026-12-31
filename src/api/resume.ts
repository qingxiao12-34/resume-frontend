import http from './http'

export interface WorkItem {
  startDate?: string
  endDate?: string
  company?: string
  position?: string
  description?: string
}

export interface ParseResult {
  fileName?: string
  storedFileName?: string
  filePath?: string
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
  storedFileName?: string
  filePath?: string
  createdAt?: string
}

export const parseResume = (file: File) => {
  const fd = new FormData()
  fd.append('file', file)
  return http.post<ParseResult>('/resumes/parse', fd).then(r => r.data)
}

export const saveResume = (data: {
  name?: string
  phone?: string
  email?: string
  fileName?: string
  storedFileName?: string
  filePath?: string
  rawText?: string
  educations?: string[]
  works?: WorkItem[]
}) => http.post<ResumeEntity>('/resumes', data).then(r => r.data)

export const listResumes = (keyword?: string) =>
  http.get<ResumeEntity[]>('/resumes', { params: { keyword } }).then(r => r.data)

export const getResume = (id: number) =>
  http.get<ResumeEntity>(`/resumes/${id}`).then(r => r.data)

export const deleteResume = (id: number) =>
  http.delete(`/resumes/${id}`).then(r => r.data)

export const parseJsonSafe = <T,>(str: string | undefined, fallback: T): T => {
  if (!str) return fallback
  try {
    return JSON.parse(str) as T
  } catch {
    return fallback
  }
}