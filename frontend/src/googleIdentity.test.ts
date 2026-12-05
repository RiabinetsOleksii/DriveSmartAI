import assert from 'node:assert/strict'
import test from 'node:test'
import {
  initializeGoogleIdentity,
  normalizeGoogleClientId,
  type GoogleCredentialResponse,
  type GoogleIdentityApi,
} from './googleIdentity.ts'

test('treats a missing or blank client ID as an unconfigured integration', () => {
  assert.equal(normalizeGoogleClientId(undefined), null)
  assert.equal(normalizeGoogleClientId('  '), null)
  assert.equal(normalizeGoogleClientId(' web-client-id '), 'web-client-id')
})

test('initializes GIS once and routes callbacks to the active StrictMode mount', () => {
  let initializeCount = 0
  const callbacks: Array<(response: GoogleCredentialResponse) => void> = []
  const api: GoogleIdentityApi = {
    initialize: (options) => {
      initializeCount += 1
      callbacks.push(options.callback)
    },
    renderButton: () => undefined,
  }
  let firstCallCount = 0
  let secondCallCount = 0

  const cleanupFirst = initializeGoogleIdentity(api, 'web-client-id', () => {
    firstCallCount += 1
  })
  cleanupFirst()
  const cleanupSecond = initializeGoogleIdentity(api, 'web-client-id', () => {
    secondCallCount += 1
  })

  assert.equal(initializeCount, 1)
  const callback = callbacks[0]
  assert.ok(callback)
  callback({ credential: 'ephemeral-id-token' })
  assert.equal(firstCallCount, 0)
  assert.equal(secondCallCount, 1)
  cleanupSecond()
})
