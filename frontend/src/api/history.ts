import { apiClient } from './client'
import type { PredictionItem } from './prediction'
import type { UserProfile } from './auth'

export interface HistoryItem {
  id: number
  classId: number
  label: string
  confidence: number
  topPredictions: PredictionItem[]
  originalFilename: string
  createdAt: string
}

export interface HistoryPage {
  content: HistoryItem[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export async function getHistory(page: number, size = 20) {
  const response = await apiClient.get<HistoryPage>('/history', { params: { page, size } })
  return response.data
}

export async function deleteHistory(id: number) {
  await apiClient.delete(`/history/${id}`)
}

export async function getProfile(): Promise<UserProfile> {
  const response = await apiClient.get<UserProfile>('/history/profile')
  return response.data
}
