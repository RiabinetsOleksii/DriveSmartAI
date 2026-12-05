import { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { Alert, Box, CircularProgress, Stack, Typography } from '@mui/material'
import {
  initializeGoogleIdentity,
  loadGoogleIdentity,
  normalizeGoogleClientId,
  type GoogleIdentityApi,
} from './googleIdentity'

interface GoogleSignInButtonProps {
  onCredential: (credential: string) => Promise<void>
  buttonText?: 'signin_with' | 'continue_with'
}

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message
    if (typeof message === 'string') return message
  }
  return 'Не вдалося завершити вхід через Google. Спробуйте ще раз.'
}

export function GoogleSignInButton({
  onCredential,
  buttonText = 'signin_with',
}: GoogleSignInButtonProps) {
  const clientId = normalizeGoogleClientId(import.meta.env.VITE_GOOGLE_CLIENT_ID)
  const buttonContainer = useRef<HTMLDivElement>(null)
  const onCredentialRef = useRef(onCredential)
  const processing = useRef(false)
  const [loading, setLoading] = useState(Boolean(clientId))
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    onCredentialRef.current = onCredential
  }, [onCredential])

  useEffect(() => {
    if (!clientId) return

    let active = true
    const container = buttonContainer.current
    let identityApi: GoogleIdentityApi | null = null
    let resizeObserver: ResizeObserver | null = null
    let unregisterCallback: () => void = () => undefined
    let renderedWidth: number | null = null

    const renderButton = () => {
      if (!active || !identityApi || !container) return

      const width = Math.max(200, Math.min(400, Math.floor(container.getBoundingClientRect().width)))
      if (width === renderedWidth) return
      renderedWidth = width
      container.replaceChildren()
      identityApi.renderButton(container, {
        theme: 'outline',
        size: 'large',
        text: buttonText,
        shape: 'rectangular',
        width,
        locale: 'uk',
      })
    }

    loadGoogleIdentity()
      .then((api) => {
        if (!active) return
        identityApi = api
        unregisterCallback = initializeGoogleIdentity(api, clientId, (response) => {
          const credential = response.credential
          if (!active || !credential || processing.current) return
          processing.current = true
          setError(null)
          setSubmitting(true)
          void onCredentialRef.current(credential)
            .catch((caught: unknown) => setError(getErrorMessage(caught)))
            .finally(() => {
              processing.current = false
              if (active) setSubmitting(false)
            })
        })
        renderButton()
        if (typeof ResizeObserver !== 'undefined' && container) {
          resizeObserver = new ResizeObserver(renderButton)
          resizeObserver.observe(container)
        }
        setLoading(false)
      })
      .catch(() => {
        if (!active) return
        setLoading(false)
        setError('Не вдалося завантажити Google Identity Services. Спробуйте пізніше.')
      })

    return () => {
      active = false
      unregisterCallback()
      resizeObserver?.disconnect()
      container?.replaceChildren()
    }
  }, [buttonText, clientId])

  if (!clientId) {
    return (
      <Alert severity="info" role="status">
        Google-вхід не налаштовано. Додайте VITE_GOOGLE_CLIENT_ID до frontend/.env.
      </Alert>
    )
  }

  return (
    <Stack spacing={1} aria-busy={submitting}>
      <Box sx={{ position: 'relative', minHeight: 44 }}>
        <Box
          ref={buttonContainer}
          sx={{
            width: '100%',
            minHeight: 44,
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: submitting ? 'none' : 'auto',
            opacity: submitting ? 0.6 : 1,
            visibility: loading ? 'hidden' : 'visible',
          }}
        />
        {loading && (
          <Box sx={{ position: 'absolute', inset: 0, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <CircularProgress size={24} aria-label="Завантаження Google Identity Services" />
          </Box>
        )}
      </Box>
      {submitting && <Typography role="status" align="center">Виконуємо вхід через Google…</Typography>}
      {error && <Alert severity="error" role="alert">{error}</Alert>}
    </Stack>
  )
}
