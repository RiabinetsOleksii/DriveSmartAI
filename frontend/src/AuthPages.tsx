import { useState, type FormEvent, type ReactNode } from 'react'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Divider,
  IconButton,
  InputAdornment,
  Link,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { loginUser, registerUser } from './api/auth'
import { useAuth } from './auth-context'
import { GoogleSignInButton } from './GoogleSignInButton'
import { ProductIcon } from './DesignSystem'

function getApiError(error: unknown, isRegistration: boolean): string {
  if (error && typeof error === 'object' && 'response' in error) {
    const response = (error as { response?: { status?: number; data?: { message?: unknown } } }).response
    if (response?.status === 401) return 'Електронна пошта або пароль неправильні.'
    if (response?.status === 409) return 'Акаунт із цією електронною поштою вже існує. Увійдіть або використайте іншу адресу.'
    if (response?.status === 400) return 'Перевірте введені дані та спробуйте ще раз.'
    if (typeof response?.data?.message === 'string' && /[А-Яа-яІіЇїЄє]/.test(response.data.message)) {
      return response.data.message
    }
  }
  return isRegistration
    ? 'Не вдалося створити акаунт. Перевірте з’єднання та спробуйте ще раз.'
    : 'Не вдалося увійти. Перевірте з’єднання та спробуйте ще раз.'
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
      setError(getApiError(caught, false))
    } finally {
      setLoading(false)
    }
  }

  const submitGoogle = async (credential: string) => {
    await loginWithGoogle(credential)
    navigate('/recognition')
  }

  return (
    <AuthLayout title="Вхід до акаунта" subtitle="Поверніться до розпізнавання та особистої історії.">
      {error && <Alert severity="error" sx={{ mb: 2 }} role="alert">{error}</Alert>}
      <Box component="form" onSubmit={submit}>
        <Stack spacing={2}>
          <TextField
            fullWidth
            label="Електронна пошта"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          <PasswordInput
            label="Пароль"
            autoComplete="current-password"
            value={password}
            onChange={setPassword}
          />
          <Button type="submit" variant="contained" size="large" disabled={loading} sx={{ minHeight: 48 }}>
            {loading ? 'Виконуємо вхід…' : 'Увійти'}
          </Button>
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
            Ще не маєте акаунта? <Link component={RouterLink} to="/register">Створити акаунт</Link>
          </Typography>
        </Stack>
      </Box>
      <Divider sx={{ my: 2.5 }}>
        <Typography variant="caption" color="text.secondary">або</Typography>
      </Divider>
      <Stack spacing={1.5}>
        <Typography variant="body2" color="text.secondary" align="center">Продовжити через Google</Typography>
        <GoogleSignInButton onCredential={submitGoogle} />
      </Stack>
    </AuthLayout>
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
    if (password !== confirmation) { setError('Паролі не збігаються.'); return }
    setLoading(true)
    try {
      const result = await registerUser({ email, displayName, password })
      login(result.accessToken, result.user)
      navigate('/recognition')
    } catch (caught) {
      setError(getApiError(caught, true))
    } finally {
      setLoading(false)
    }
  }

  const submitGoogle = async (credential: string) => {
    await loginWithGoogle(credential)
    navigate('/recognition')
  }

  return (
    <AuthLayout title="Створити акаунт" subtitle="Збережена історія розпізнавань буде доступна після входу.">
      {error && <Alert severity="error" sx={{ mb: 2 }} role="alert">{error}</Alert>}
      <Box component="form" onSubmit={submit}>
        <Stack spacing={2}>
          <TextField
            fullWidth
            label="Електронна пошта"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          <TextField
            fullWidth
            label="Ім’я"
            autoComplete="name"
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            required
            slotProps={{ htmlInput: { maxLength: 100 } }}
          />
          <PasswordInput
            label="Пароль"
            autoComplete="new-password"
            value={password}
            onChange={setPassword}
            helperText="Щонайменше 8 символів"
          />
          <PasswordInput
            label="Підтвердження пароля"
            autoComplete="new-password"
            value={confirmation}
            onChange={setConfirmation}
          />
          <Button type="submit" variant="contained" size="large" disabled={loading} sx={{ minHeight: 48 }}>
            {loading ? 'Створюємо акаунт…' : 'Зареєструватися'}
          </Button>
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
            Уже маєте акаунт? <Link component={RouterLink} to="/login">Увійти</Link>
          </Typography>
        </Stack>
      </Box>
      <Divider sx={{ my: 2.5 }}>
        <Typography variant="caption" color="text.secondary">або</Typography>
      </Divider>
      <Stack spacing={1.5}>
        <Typography variant="body2" color="text.secondary" align="center">Зареєструватися через Google</Typography>
        <GoogleSignInButton buttonText="continue_with" onCredential={submitGoogle} />
      </Stack>
    </AuthLayout>
  )
}

function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 }, px: { xs: 2, sm: 3 } }}>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 0.9fr) minmax(0, 1.1fr)' }, gap: { xs: 2, md: 3 }, alignItems: 'stretch' }}>
        <Box
          sx={{
            minHeight: { xs: 180, md: 560 },
            p: { xs: 2.5, sm: 3.5, md: 4 },
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            overflow: 'hidden',
            border: '1px solid var(--ds-accent-border)',
            borderRadius: 4,
            background: 'var(--ds-card-gradient)',
          }}
        >
          <Box>
            <Stack direction="row" spacing={1.2} sx={{ alignItems: 'center', mb: { xs: 2.5, md: 5 } }}>
              <Box sx={{ width: 38, height: 38, display: 'grid', placeItems: 'center', borderRadius: 2, color: 'secondary.main', bgcolor: 'var(--ds-accent-soft)' }}>
                <ProductIcon name="steering" />
              </Box>
              <Typography sx={{ fontWeight: 700, letterSpacing: '-0.035em' }}>
                DriveSmart <Box component="span" sx={{ color: 'secondary.main' }}>AI</Box>
              </Typography>
            </Stack>
            <Typography variant="h2" sx={{ fontSize: { xs: '1.65rem', md: '2.5rem' }, lineHeight: 1.15, maxWidth: 420 }}>
              Розумніше за кермом
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 1.5, maxWidth: 430, lineHeight: 1.7 }}>
              Розпізнавайте дорожні знаки, вивчайте каталог із 43 класів і тренуйте знання у власному темпі.
            </Typography>
          </Box>
          <Stack spacing={1.25} sx={{ mt: { xs: 2.5, md: 5 } }}>
            <AuthBenefit icon="scan" text="Класифікація одного знака на фото" />
            <AuthBenefit icon="history" text="Історія ваших збережених результатів" />
            <AuthBenefit icon="shield" text="Захищений вхід через акаунт" />
          </Stack>
        </Box>

        <Card variant="outlined" sx={{ minWidth: 0, background: 'var(--ds-card-gradient)' }}>
          <CardContent sx={{ p: { xs: 2.25, sm: 3.5, md: 4.5 } }}>
            <Typography variant="overline" color="secondary.main" sx={{ letterSpacing: '0.12em' }}>DRIVESMART AI</Typography>
            <Typography component="h1" variant="h3" sx={{ mt: 0.5, mb: 0.75, fontSize: { xs: '1.7rem', md: '2.1rem' }, lineHeight: 1.2 }}>
              {title}
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 2.5, lineHeight: 1.6 }}>{subtitle}</Typography>
            {children}
          </CardContent>
        </Card>
      </Box>
    </Container>
  )
}

function AuthBenefit({ icon, text }: { icon: 'scan' | 'history' | 'shield'; text: string }) {
  return (
    <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
      <Box sx={{ color: 'secondary.main', display: 'grid', placeItems: 'center' }}>
        <ProductIcon name={icon} size={18} />
      </Box>
      <Typography variant="body2" color="text.secondary">{text}</Typography>
    </Stack>
  )
}

function PasswordInput({
  label,
  autoComplete,
  value,
  onChange,
  helperText,
}: {
  label: string
  autoComplete: string
  value: string
  onChange: (value: string) => void
  helperText?: string
}) {
  const [visible, setVisible] = useState(false)
  return (
    <TextField
      fullWidth
      label={label}
      type={visible ? 'text' : 'password'}
      autoComplete={autoComplete}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      required
      helperText={helperText}
      slotProps={{
        input: {
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                aria-label={visible ? 'Приховати пароль' : 'Показати пароль'}
                onClick={() => setVisible((current) => !current)}
                edge="end"
                size="small"
              >
                <ProductIcon name={visible ? 'eyeOff' : 'eye'} size={19} />
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  )
}
