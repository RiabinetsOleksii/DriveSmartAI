import { apiClient } from './client'

export interface UserProfile {
  id: number
  email: string
  displayName: string
  createdAt: string
  predictionCount: number
}

export interface AuthUser {
  id: number
  email: string
  displayName: string
  createdAt: string
}

export interface AuthResponse {
  accessToken: string
  tokenType: 'Bearer'
  user: AuthUser
}

export async function registerUser(input: { email: string; password: string; displayName: string }) {
  const response = await apiClient.post<AuthResponse>('/auth/register', input)
  return response.data
}

export async function loginUser(input: { email: string; password: string }) {
  const response = await apiClient.post<AuthResponse>('/auth/login', input)
  return response.data
}

export async function getCurrentUser() {
  const response = await apiClient.get<AuthUser>('/auth/me')
  return response.data
}
