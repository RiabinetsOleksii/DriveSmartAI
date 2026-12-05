import axios from 'axios'

export const TOKEN_KEY = 'drivesmart_access_token'

export const apiClient = axios.create({ baseURL: '/api' })

function getErrorCode(data: unknown): unknown {
  if (typeof data !== 'object' || data === null || !('error' in data)) return undefined
  return data.error
}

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
      const errorCode = getErrorCode(error.response.data)
      const publicAuthEndpoint = ['/auth/login', '/auth/register', '/auth/google']
        .some((endpoint) => requestUrl.endsWith(endpoint))
      const invalidGoogleCredential = requestUrl.endsWith('/auth/google/link')
        && errorCode === 'INVALID_GOOGLE_CREDENTIAL'
      if (!publicAuthEndpoint && !invalidGoogleCredential) {
        sessionStorage.removeItem(TOKEN_KEY)
        window.location.assign('/login')
      }
    }
    return Promise.reject(error)
  },
)
