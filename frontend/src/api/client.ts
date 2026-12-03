import axios from 'axios'

export const TOKEN_KEY = 'drivesmart_access_token'

export const apiClient = axios.create({ baseURL: '/api' })

apiClient.interceptors.request.use((config) => {
  const token = sessionStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const requestUrl = error.config?.url ?? ''
      if (!requestUrl.includes('/auth/login') && !requestUrl.includes('/auth/register')) {
        sessionStorage.removeItem(TOKEN_KEY)
        window.location.assign('/login')
      }
    }
    return Promise.reject(error)
  },
)
