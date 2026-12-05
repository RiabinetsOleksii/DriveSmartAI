import assert from 'node:assert/strict'
import test from 'node:test'
import { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from 'axios'
import { exchangeGoogleCredential, linkGoogleAccount, type AuthResponse, type AuthUser } from './auth.ts'
import { apiClient, TOKEN_KEY } from './client.ts'

interface TestStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

function installMockResponse(responseData: AuthResponse | AuthUser, currentSessionToken: string | null = null) {
  const previousAdapter = apiClient.defaults.adapter
  const previousStorage = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage')
  const storageWrites: Array<[string, string]> = []
  const storage: TestStorage = {
    getItem: (key) => key === TOKEN_KEY ? currentSessionToken : null,
    setItem: (key, value) => storageWrites.push([key, value]),
    removeItem: () => undefined,
  }
  let request: InternalAxiosRequestConfig | null = null

  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true,
    value: storage,
  })
  apiClient.defaults.adapter = async (config) => {
    request = config
    return {
      data: responseData,
      status: 200,
      statusText: 'OK',
      headers: new AxiosHeaders(),
      config,
    }
  }

  return {
    getRequest: () => request,
    storageWrites,
    restore: () => {
      apiClient.defaults.adapter = previousAdapter
      if (previousStorage) {
        Object.defineProperty(globalThis, 'sessionStorage', previousStorage)
      } else {
        Reflect.deleteProperty(globalThis, 'sessionStorage')
      }
    },
  }
}

test('exchanges Google credential in the POST body without persisting or URL-encoding it', async () => {
  const response: AuthResponse = {
    accessToken: 'drivesmart-app-jwt',
    tokenType: 'Bearer',
    user: {
      id: 8,
      email: 'google@example.com',
      displayName: 'Google User',
      createdAt: '2026-01-01T00:00:00Z',
      passwordLoginEnabled: false,
      googleConnected: true,
    },
  }
  const mock = installMockResponse(response)
  try {
    const result = await exchangeGoogleCredential('one-time-google-id-token')
    const request = mock.getRequest()

    assert.equal(result.accessToken, 'drivesmart-app-jwt')
    assert.equal(request?.url, '/auth/google')
    assert.deepEqual(JSON.parse(String(request?.data)), { credential: 'one-time-google-id-token' })
    assert.equal(request?.url?.includes('one-time-google-id-token'), false)
    assert.equal(request?.headers.get('Authorization'), undefined)
    assert.deepEqual(mock.storageWrites, [])
  } finally {
    mock.restore()
  }
})

test('links a Google credential using the current DriveSmart session JWT', async () => {
  const response: AuthUser = {
    id: 8,
    email: 'driver@example.com',
    displayName: 'Driver',
    createdAt: '2026-01-01T00:00:00Z',
    passwordLoginEnabled: true,
    googleConnected: true,
  }
  const mock = installMockResponse(response, 'drivesmart-session-jwt')
  try {
    const result = await linkGoogleAccount('one-time-google-id-token')
    const request = mock.getRequest()

    assert.equal(result.googleConnected, true)
    assert.equal(request?.url, '/auth/google/link')
    assert.equal(request?.headers.get('Authorization'), 'Bearer drivesmart-session-jwt')
    assert.deepEqual(JSON.parse(String(request?.data)), { credential: 'one-time-google-id-token' })
    assert.deepEqual(mock.storageWrites, [])
  } finally {
    mock.restore()
  }
})

test('keeps the application session when Google credential validation fails during linking', async () => {
  const previousAdapter = apiClient.defaults.adapter
  const previousStorage = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage')
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, 'window')
  let removals = 0
  let redirects = 0
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true,
    value: {
      getItem: (key: string) => key === TOKEN_KEY ? 'drivesmart-session-jwt' : null,
      setItem: () => undefined,
      removeItem: () => { removals += 1 },
    },
  })
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: { location: { assign: () => { redirects += 1 } } },
  })
  apiClient.defaults.adapter = async (config) => {
    const response = {
      data: { error: 'INVALID_GOOGLE_CREDENTIAL' },
      status: 401,
      statusText: 'Unauthorized',
      headers: new AxiosHeaders(),
      config,
    }
    throw new AxiosError('Unauthorized', AxiosError.ERR_BAD_REQUEST, config, undefined, response)
  }

  try {
    await assert.rejects(linkGoogleAccount('invalid-google-token'))
    assert.equal(removals, 0)
    assert.equal(redirects, 0)
  } finally {
    apiClient.defaults.adapter = previousAdapter
    if (previousStorage) Object.defineProperty(globalThis, 'sessionStorage', previousStorage)
    else Reflect.deleteProperty(globalThis, 'sessionStorage')
    if (previousWindow) Object.defineProperty(globalThis, 'window', previousWindow)
    else Reflect.deleteProperty(globalThis, 'window')
  }
})
