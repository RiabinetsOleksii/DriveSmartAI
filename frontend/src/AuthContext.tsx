import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  exchangeGoogleCredential,
  getCurrentUser,
  linkGoogleAccount,
  type AuthUser,
} from './api/auth'
import { TOKEN_KEY } from './api/client'

interface AuthContextValue {
  user: AuthUser | null
  token: string | null
  loading: boolean
  login: (token: string, user: AuthUser) => void
  loginWithGoogle: (credential: string) => Promise<void>
  linkGoogle: (credential: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

function tokenIsExpired(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    return typeof payload.exp !== 'number' || payload.exp * 1000 <= Date.now()
  } catch {
    return true
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => sessionStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!token || tokenIsExpired(token)) {
      sessionStorage.removeItem(TOKEN_KEY)
      setToken(null)
      setUser(null)
      setLoading(false)
      return
    }
    let expiryTimer: number | undefined
    try {
      const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
      if (typeof payload.exp === 'number') {
        expiryTimer = window.setTimeout(() => {
          sessionStorage.removeItem(TOKEN_KEY)
          setToken(null)
          setUser(null)
          window.location.assign('/login')
        }, Math.max(0, payload.exp * 1000 - Date.now()))
      }
    } catch {
      // tokenIsExpired already validated the token payload.
    }
    getCurrentUser()
      .then(setUser)
      .catch(() => {
        sessionStorage.removeItem(TOKEN_KEY)
        setToken(null)
        setUser(null)
      })
      .finally(() => setLoading(false))
    return () => {
      if (expiryTimer !== undefined) window.clearTimeout(expiryTimer)
    }
  }, [token])

  const value = useMemo<AuthContextValue>(() => ({
    user,
    token,
    loading,
    login: (newToken, newUser) => {
      sessionStorage.setItem(TOKEN_KEY, newToken)
      setToken(newToken)
      setUser(newUser)
    },
    loginWithGoogle: async (credential) => {
      const result = await exchangeGoogleCredential(credential)
      sessionStorage.setItem(TOKEN_KEY, result.accessToken)
      setToken(result.accessToken)
      setUser(result.user)
    },
    linkGoogle: async (credential) => {
      const updatedUser = await linkGoogleAccount(credential)
      setUser(updatedUser)
    },
    logout: () => {
      sessionStorage.removeItem(TOKEN_KEY)
      setToken(null)
      setUser(null)
    },
  }), [loading, token, user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
