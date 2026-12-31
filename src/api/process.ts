import http from './http'

export interface CandidateProcess {
  id?: number
  resumeId?: number
  hrId?: number
  hrName?: string
  firstInterviewTime?: string
  firstInterviewResult?: string
  firstInterviewComment?: string
  secondInterviewTime?: string
  secondInterviewResult?: string
  secondInterviewComment?: string
  offerStatus?: string
  onboardStatus?: string
  onboardDate?: string
  probationStatus?: string
  probationEndDate?: string
  resignDate?: string
}

export const getProcess = (resumeId: number) =>
  http.get<CandidateProcess>(`/process/${resumeId}`).then(r => r.data)

export const saveProcess = (resumeId: number, data: CandidateProcess) =>
  http.post<CandidateProcess>(`/process/${resumeId}`, data).then(r => r.data)