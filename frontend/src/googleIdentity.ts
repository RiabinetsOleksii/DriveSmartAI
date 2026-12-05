export interface GoogleCredentialResponse {
  credential?: string
}

export interface GoogleIdentityApi {
  initialize(options: {
    client_id: string
    callback: (response: GoogleCredentialResponse) => void
    auto_select?: boolean
    cancel_on_tap_outside?: boolean
  }): void
  renderButton(
    parent: HTMLElement,
    options: {
      theme: 'outline'
      size: 'large'
      text: 'signin_with' | 'continue_with'
      shape: 'rectangular'
      width: number
      locale: 'uk'
    },
  ): void
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: GoogleIdentityApi
      }
    }
  }
}

const scriptUrl = 'https://accounts.google.com/gsi/client'
let scriptPromise: Promise<GoogleIdentityApi> | null = null
let initializedClientId: string | null = null
let activeCredentialCallback: ((response: GoogleCredentialResponse) => void) | null = null

export function normalizeGoogleClientId(clientId: string | undefined): string | null {
  const normalized = clientId?.trim()
  return normalized ? normalized : null
}

export function loadGoogleIdentity(): Promise<GoogleIdentityApi> {
  const loadedApi = window.google?.accounts?.id
  if (loadedApi) return Promise.resolve(loadedApi)
  if (scriptPromise) return scriptPromise

  scriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = scriptUrl
    script.async = true
    script.defer = true
    script.onload = () => {
      const api = window.google?.accounts?.id
      if (api) {
        resolve(api)
      } else {
        script.remove()
        scriptPromise = null
        reject(new Error('Google Identity Services did not initialize'))
      }
    }
    script.onerror = () => {
      script.remove()
      scriptPromise = null
      reject(new Error('Google Identity Services failed to load'))
    }
    document.head.appendChild(script)
  })

  return scriptPromise
}

export function initializeGoogleIdentity(
  api: GoogleIdentityApi,
  clientId: string,
  callback: (response: GoogleCredentialResponse) => void,
): () => void {
  activeCredentialCallback = callback
  if (initializedClientId !== clientId) {
    api.initialize({
      client_id: clientId,
      auto_select: false,
      cancel_on_tap_outside: true,
      callback: (response) => activeCredentialCallback?.(response),
    })
    initializedClientId = clientId
  }

  return () => {
    if (activeCredentialCallback === callback) activeCredentialCallback = null
  }
}
