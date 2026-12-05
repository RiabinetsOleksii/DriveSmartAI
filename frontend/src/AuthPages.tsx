import { useState, type FormEvent } from 'react'
import { Alert, Box, Button, Container, Card, CardContent, Link, Stack, TextField, Typography } from '@mui/material'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { loginUser, registerUser } from './api/auth'
import { useAuth } from './AuthContext'
import { GoogleSignInButton } from './GoogleSignInButton'

function getApiError(error: unknown): string {
  if (error && typeof error === 'object' && 'response' in error) {
    const response = (error as { response?: { data?: { message?: unknown } } }).response
    if (typeof response?.data?.message === 'string') return response.data.message
  }
  return 'Сталася помилка. Спробуйте ще раз.'
}

export function LoginPage() {
  const navigate = useNavigate()
  const { login, loginWithGoogle } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const result = await loginUser({ email, password })
      login(result.accessToken, result.user)
      navigate('/recognition')
    } catch (caught) {
      setError(getApiError(caught))
    } finally {
      setLoading(false)
    }
  }

  const submitGoogle = async (credential: string) => {
    await loginWithGoogle(credential)
    navigate('/recognition')
  }

  return (
    <Container maxWidth="sm" sx={{ py: { xs: 5, md: 9 } }}>
      <Card variant="outlined"><CardContent sx={{ p: { xs: 3, md: 5 } }}>
        <Typography variant="h4" sx={{ mb: 3, fontWeight: 800 }}>Вхід</Typography>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <Box component="form" onSubmit={submit}>
          <Stack spacing={2}>
            <TextField label="Email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
            <TextField label="Пароль" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
            <Button type="submit" variant="contained" size="large" disabled={loading}>{loading ? 'Входимо…' : 'Увійти'}</Button>
            <Typography sx={{ textAlign: 'center' }}>Немає акаунта? <Link component={RouterLink} to="/register">Зареєструватися</Link></Typography>
          </Stack>
        </Box>
        <Stack spacing={2} sx={{ mt: 3 }}>
          <Typography color="text.secondary" align="center">Або продовжте через</Typography>
          <GoogleSignInButton onCredential={submitGoogle} />
        </Stack>
      </CardContent></Card>
    </Container>
  )
}

export function RegisterPage() {
  const navigate = useNavigate()
  const { login, loginWithGoogle } = useAuth()
  const [email, setEmail] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    if (password.length < 8) { setError('Пароль має містити щонайменше 8 символів.'); return }
    if (password !== confirmation) { setError('Паролі не співпадають.'); return }
    setLoading(true)
    try {
      const result = await registerUser({ email, displayName, password })
      login(result.accessToken, result.user)
      navigate('/recognition')
    } catch (caught) {
      setError(getApiError(caught))
    } finally {
      setLoading(false)
    }
  }

  const submitGoogle = async (credential: string) => {
    await loginWithGoogle(credential)
    navigate('/recognition')
  }

  return (
    <Container maxWidth="sm" sx={{ py: { xs: 5, md: 9 } }}>
      <Card variant="outlined"><CardContent sx={{ p: { xs: 3, md: 5 } }}>
        <Typography variant="h4" sx={{ mb: 3, fontWeight: 800 }}>Реєстрація</Typography>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <Box component="form" onSubmit={submit}>
          <Stack spacing={2}>
            <TextField label="Email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
            <TextField label="Імʼя користувача" value={displayName} onChange={(event) => setDisplayName(event.target.value)} required slotProps={{ htmlInput: { maxLength: 100 } }} />
            <TextField label="Пароль" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required helperText="Мінімум 8 символів" />
            <TextField label="Підтвердіть пароль" type="password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} required />
            <Button type="submit" variant="contained" size="large" disabled={loading}>{loading ? 'Реєструємо…' : 'Створити акаунт'}</Button>
            <Typography sx={{ textAlign: 'center' }}>Вже є акаунт? <Link component={RouterLink} to="/login">Увійти</Link></Typography>
          </Stack>
        </Box>
        <Stack spacing={2} sx={{ mt: 3 }}>
          <Typography color="text.secondary" align="center">Або зареєструйтеся через</Typography>
          <GoogleSignInButton buttonText="continue_with" onCredential={submitGoogle} />
        </Stack>
      </CardContent></Card>
    </Container>
  )
}
