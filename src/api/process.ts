import axios from 'axios'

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
  axios.get<CandidateProcess>(`/api/process/${resumeId}`).then(r => r.data)

export const saveProcess = (resumeId: number, data: CandidateProcess) =>
  axios.post<CandidateProcess>(`/api/process/${resumeId}`, data).then(r => r.data)