import { lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from 'react'
import { BrowserRouter, Link, Navigate, NavLink, Route, Routes, useNavigate } from 'react-router-dom'
import {
  AppBar,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  CssBaseline,
  Drawer,
  IconButton,
  LinearProgress,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Stack,
  Toolbar,
  Typography,
} from '@mui/material'
import { ThemeProvider } from '@mui/material/styles'
import type { PaletteMode } from '@mui/material'
import { getHealthStatus } from './api/health'
import { useAuth } from './auth-context'
import { LoginPage, RegisterPage } from './AuthPages'
import { HistoryPageView, ProfilePage } from './ProfileHistoryPages'
import { CatalogPage, SignDetailPage } from './CatalogPages'
import { TrainingPage } from './TrainingPage'
import { CATALOG_ROUTE, SIGN_DETAIL_ROUTE, TRAINING_ROUTE } from './featureRoutes'
import { ThemeToggle } from './ThemeToggle'
import { MetricCard, ProductIcon as Icon } from './DesignSystem'
import { modelEvaluation } from './modelEvaluation'
import { createAppTheme, getInitialThemeMode } from './theme'
import './App.css'

const RecognitionPage = lazy(() => import('./RecognitionPage'))
const DashboardPage = lazy(() => import('./DashboardPage'))
const AiLabPage = lazy(() => import('./AiLabPage'))

const navigation = [
  { label: 'Головна', path: '/' },
  { label: 'Розпізнавання', path: '/recognition' },
  { label: 'Каталог знаків', path: CATALOG_ROUTE },
  { label: 'Тренування', path: TRAINING_ROUTE },
  { label: 'AI-дослідження', path: '/ai-lab' },
]

export default function App() {
  const [mode, setMode] = useState<PaletteMode>(getInitialThemeMode)
  const theme = useMemo(() => createAppTheme(mode), [mode])

  const toggleMode = () => {
    setMode((current) => {
      const next = current === 'dark' ? 'light' : 'dark'
      window.localStorage.setItem('drivesmart-theme', next)
      return next
    })
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <AppLayout mode={mode} onToggleTheme={toggleMode} />
      </BrowserRouter>
    </ThemeProvider>
  )
}

function AppLayout({ mode, onToggleTheme }: { mode: PaletteMode; onToggleTheme: () => void }) {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const { user, logout, loading } = useAuth()

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: 'var(--ds-header-background)',
          color: 'text.primary',
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Toolbar sx={{ minHeight: '58px !important', maxWidth: 1440, width: '100%', mx: 'auto', px: { xs: 2, md: 3 }, gap: { xs: 1, md: 2 } }}>
          <Button component={Link} to="/" color="inherit" aria-label="DriveSmart AI — головна" sx={{ mr: 'auto', p: 0, minWidth: 0, flexShrink: 0 }}>
            <Typography component="span" sx={{ fontSize: { xs: 20, md: 24 }, fontWeight: 700, letterSpacing: '-0.045em', lineHeight: 1 }}>
              DriveSmart<Box component="span" sx={{ color: 'secondary.main', ml: 0.45 }}>AI</Box>
            </Typography>
          </Button>

          <Box component="nav" aria-label="Основна навігація" sx={{ display: { xs: 'none', lg: 'flex' }, alignItems: 'stretch', alignSelf: 'stretch', gap: { lg: 1.1, xl: 2 } }}>
            {navigation.map((item) => <NavigationLink key={item.path} {...item} />)}
            {user && <NavigationLink label="Аналітика" path="/dashboard" />}
          </Box>

          <ThemeToggle mode={mode} onToggle={onToggleTheme} />

          <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 1, pl: { lg: 1.5 }, ml: { lg: 0.25 }, borderLeft: { lg: '1px solid' }, borderColor: 'divider', flexShrink: 0 }}>
            {!loading && (user ? (
              <>
                <Button component={Link} to="/profile" color="inherit" sx={{ fontSize: 14, fontWeight: 500, minWidth: 0, px: 1 }}>
                  {user.displayName}
                </Button>
                <Button color="inherit" onClick={logout} sx={{ fontSize: 14, fontWeight: 500, px: 1 }}>Вийти</Button>
              </>
            ) : (
              <>
                <Button component={Link} to="/login" color="inherit" sx={{ fontSize: 14, fontWeight: 500 }}>Вхід</Button>
                <Button component={Link} to="/register" variant="contained" sx={{ px: 2.2, py: 0.75, minWidth: 0, fontSize: 14 }}>Реєстрація</Button>
              </>
            ))}
          </Box>

          <IconButton aria-label="Відкрити мобільну навігацію" onClick={() => setDrawerOpen(true)} sx={{ display: { lg: 'none' }, border: '1px solid', borderColor: 'divider', width: 36, height: 36 }}>
            <Icon name="menu" size={18} />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)} slotProps={{ paper: { sx: { width: 'min(86vw, 320px)', bgcolor: 'background.paper', pt: 1 } } }}>
        <Box sx={{ px: 2, py: 2.5 }}>
          <Typography sx={{ fontWeight: 600, fontSize: 18, mb: 2 }}>Навігація</Typography>
          <List disablePadding>
            {navigation.map((item) => (
              <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton component={NavLink} to={item.path} onClick={() => setDrawerOpen(false)} sx={{ borderRadius: 1.5, '&.active': { bgcolor: 'action.selected', color: 'var(--ds-primary-text)' } }}>
                  <ListItemText primary={item.label} />
                </ListItemButton>
              </ListItem>
            ))}
            {!loading && (user ? (
              <>
                <ListItem disablePadding><ListItemButton component={NavLink} to="/dashboard" onClick={() => setDrawerOpen(false)} sx={{ borderRadius: 1.5 }}><ListItemText primary="Аналітика" /></ListItemButton></ListItem>
                <ListItem disablePadding><ListItemButton component={NavLink} to="/profile" onClick={() => setDrawerOpen(false)} sx={{ borderRadius: 1.5 }}><ListItemText primary="Профіль" /></ListItemButton></ListItem>
                <ListItem disablePadding><ListItemButton onClick={() => { logout(); setDrawerOpen(false) }} sx={{ borderRadius: 1.5 }}><ListItemText primary="Вийти" /></ListItemButton></ListItem>
              </>
            ) : (
              <>
                <ListItem disablePadding><ListItemButton component={NavLink} to="/login" onClick={() => setDrawerOpen(false)} sx={{ borderRadius: 1.5 }}><ListItemText primary="Вхід" /></ListItemButton></ListItem>
                <ListItem disablePadding><ListItemButton component={NavLink} to="/register" onClick={() => setDrawerOpen(false)} sx={{ borderRadius: 1.5 }}><ListItemText primary="Реєстрація" /></ListItemButton></ListItem>
              </>
            ))}
          </List>
        </Box>
      </Drawer>

      <Box component="main" sx={{ flex: 1 }}>
        <Suspense fallback={<Box sx={{ py: 8 }}><LinearProgress /></Box>}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/recognition" element={<RecognitionPage />} />
            <Route path={CATALOG_ROUTE} element={<CatalogPage />} />
            <Route path={SIGN_DETAIL_ROUTE} element={<SignDetailPage />} />
            <Route path={TRAINING_ROUTE} element={<TrainingPage />} />
            <Route path="/ai-lab" element={<AiLabPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
            <Route path="/history" element={<ProtectedRoute><HistoryPageView /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
            <Route path="*" element={<PlaceholderPage />} />
          </Routes>
        </Suspense>
      </Box>
      <Footer />
    </Box>
  )
}

function NavigationLink({ label, path }: { label: string; path: string }) {
  return (
    <Button
      component={NavLink}
      to={path}
      sx={{
        position: 'relative',
        px: { lg: 0.6, xl: 0.8 },
        minWidth: 0,
        minHeight: 0,
        alignSelf: 'stretch',
        borderRadius: 0,
        color: 'text.secondary',
        fontSize: 14,
        fontWeight: 500,
        whiteSpace: 'nowrap',
        '&::after': {
          position: 'absolute',
          right: 0,
          bottom: 0,
          left: 0,
          height: 2,
          bgcolor: 'primary.main',
          transform: 'scaleX(0)',
          transformOrigin: 'center',
          transition: 'transform 160ms ease',
          content: '""',
        },
        '&:hover': { bgcolor: 'transparent', color: 'text.primary' },
        '&.active': { color: 'text.primary', bgcolor: 'transparent' },
        '&.active::after': { transform: 'scaleX(1)' },
      }}
    >
      {label}
    </Button>
  )
}

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return <Container sx={{ py: 8, textAlign: 'center' }}><CircularProgress /></Container>
  return user ? children : <Navigate to="/login" replace />
}

function HomePage() {
  const navigate = useNavigate()
  const [status, setStatus] = useState<'loading' | 'online' | 'offline'>('loading')

  useEffect(() => {
    getHealthStatus().then(() => setStatus('online')).catch(() => setStatus('offline'))
  }, [])

  return (
    <Box className="home-page">
      <Container maxWidth="xl" sx={{ px: { xs: 2.5, sm: 3.5, lg: 4.5 }, pt: { xs: 4, sm: 5, lg: 5.5 }, pb: { xs: 3, lg: 3 } }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '0.84fr 1.16fr' }, gap: { xs: 4, lg: 4.5 }, alignItems: 'center' }}>
          <Box sx={{ minWidth: 0, pt: { lg: 0.5 } }}>
            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.1, mb: { xs: 2.2, lg: 2.7 }, px: 1.55, py: 0.7, border: '1px solid var(--ds-accent-border)', borderRadius: 999, bgcolor: 'var(--ds-accent-soft)' }}>
              <Icon name="steering" size={20} color="var(--mui-palette-secondary-main)" />
              <Typography sx={{ fontSize: 13, fontWeight: 600, letterSpacing: '0.045em', color: 'var(--ds-accent-text)' }}>РОЗУМНІШЕ ЗА КЕРМОМ</Typography>
            </Box>
            <Typography
              component="h1"
              sx={{
                maxWidth: 620,
                fontSize: { xs: 32, sm: 48, md: 54, lg: 58, xl: 62 },
                lineHeight: { xs: 1.02, lg: 1.04 },
                fontWeight: 700,
                letterSpacing: '-0.04em',
                mb: { xs: 2, lg: 2.1 },
              }}
            >
              Розпізнавайте<br />дорожні знаки<br />
              <Box component="span" sx={{ color: 'secondary.main' }}>впевнено</Box>
            </Typography>
            <Typography sx={{ maxWidth: 540, color: 'text.secondary', lineHeight: 1.5, fontSize: { xs: 16, md: 17 }, mb: { xs: 2.7, lg: 3 } }}>
              DriveSmart AI допомагає визначити дорожній знак за фотографією та краще орієнтуватися на дорозі.
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <Button
                variant="contained"
                size="large"
                onClick={() => navigate('/recognition')}
                startIcon={<Icon name="scan" size={20} />}
                endIcon={<Icon name="arrow" size={18} />}
                sx={{
                  px: 2.4,
                  py: 1.15,
                  minHeight: 48,
                  color: 'var(--ds-hero-cta-text)',
                  background: 'var(--ds-hero-cta-gradient)',
                  boxShadow: 'var(--ds-shadow-card)',
                  '&:hover': { background: 'var(--ds-hero-cta-hover)', transform: 'translateY(-1px)' },
                }}
              >
                Розпізнати знак
              </Button>
              <Button
                component={Link}
                to="/catalog"
                variant="outlined"
                size="large"
                startIcon={<Icon name="book" size={20} />}
                sx={{
                  px: 2.1,
                  py: 1.1,
                  minHeight: 48,
                  color: 'var(--ds-hero-text)',
                  borderColor: 'var(--ds-hero-text-secondary)',
                  '&.MuiButton-colorPrimary.MuiButton-outlined': {
                    color: 'var(--ds-hero-text)',
                    borderColor: 'var(--ds-hero-text-secondary)',
                  },
                  '&.MuiButton-colorPrimary.MuiButton-outlined:hover': {
                    borderColor: 'var(--ds-hero-accent-border)',
                    bgcolor: 'var(--ds-hero-accent-soft)',
                  },
                }}
              >
                Переглянути каталог
              </Button>
            </Stack>
            <Box sx={{ mt: { xs: 2.3, lg: 2.5 }, display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: status === 'online' ? 'secondary.main' : status === 'offline' ? 'error.main' : 'text.secondary', boxShadow: status === 'online' ? 'var(--ds-shadow-focus)' : 'none' }} />
              <Typography variant="caption" color="text.secondary">
                {status === 'loading' ? 'Перевіряємо доступність AI-сервісу…' : status === 'online' ? 'Сервіс розпізнавання доступний' : 'Сервіс розпізнавання тимчасово недоступний'}
              </Typography>
            </Box>
          </Box>

          <Card
            variant="outlined"
            sx={{
              minWidth: 0,
              position: 'relative',
              overflow: 'hidden',
              p: { xs: 1.25, sm: 1.6, lg: 1.8 },
              borderColor: 'var(--ds-hero-border)',
              color: 'var(--ds-hero-text)',
              boxShadow: 'var(--ds-shadow-elevated)',
              background: 'var(--ds-hero-gradient)',
              '&::before': {
                position: 'absolute',
                inset: 0,
                borderRadius: 'inherit',
                background: 'radial-gradient(ellipse at 70% 8%, var(--ds-home-accent-glow), transparent 44%)',
                pointerEvents: 'none',
                content: '""',
              },
            }}
          >
            <Stack direction="row" sx={{ position: 'relative', alignItems: 'center', justifyContent: 'space-between', px: 0.6, pb: 1.25 }}>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <Box sx={{ width: 30, height: 30, display: 'grid', placeItems: 'center', borderRadius: 1, color: 'var(--ds-hero-text-secondary)', bgcolor: 'var(--ds-hero-surface-muted)' }}>
                  <Icon name="image" size={18} />
                </Box>
                <Typography sx={{ fontSize: { xs: 13, sm: 15 }, fontWeight: 600 }}>Розпізнавання знаків</Typography>
              </Stack>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <Box sx={{ px: 1, py: 0.35, borderRadius: 1, color: 'secondary.light', bgcolor: 'var(--ds-hero-accent-soft)', fontSize: 11, fontWeight: 700 }}>AI</Box>
                <Typography variant="caption" sx={{ display: { xs: 'none', sm: 'block' }, color: 'var(--ds-hero-text-secondary)' }}>DriveSmart Vision</Typography>
              </Stack>
            </Stack>

            <Box sx={{ position: 'relative', height: { xs: 235, sm: 300, lg: 315, xl: 335 }, overflow: 'hidden', borderRadius: 2.5, border: '1px solid var(--ds-hero-border)', bgcolor: 'var(--ds-hero-surface)' }}>
              <RoadScene />
              <Card
                variant="outlined"
                sx={{
                  position: 'absolute',
                  top: { xs: 13, sm: 48, lg: 53 },
                  left: { xs: 11, sm: 22, lg: 45 },
                  width: { xs: 'min(76%, 300px)', sm: 'min(58%, 360px)', lg: 'min(54%, 390px)' },
                  p: { xs: 0.8, sm: 1 },
                  borderColor: 'var(--ds-hero-accent-border)',
                  bgcolor: 'var(--ds-hero-surface)',
                  backdropFilter: 'blur(10px)',
                  boxShadow: 'var(--ds-shadow-card)',
                }}
              >
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  <Box sx={{ width: 39, height: 39, display: 'grid', placeItems: 'center', flexShrink: 0, borderRadius: '50%', color: 'secondary.main', bgcolor: 'var(--ds-hero-accent-soft)' }}>
                    <Icon name="sign" size={21} />
                  </Box>
                  <Box sx={{ minWidth: 0, pl: 0.4 }}>
                    <Typography sx={{ fontSize: { xs: 11, sm: 14 }, fontWeight: 600, lineHeight: 1.3 }}>Обмеження швидкості 50</Typography>
                    <Typography sx={{ fontSize: { xs: 10, sm: 12 }, color: 'var(--ds-hero-text-secondary)', mt: 0.25 }}>Приклад відображення класу</Typography>
                  </Box>
                </Stack>
              </Card>
              <Box
                sx={{
                  position: 'absolute',
                  right: { xs: 33, sm: 47, lg: 65 },
                  top: { xs: 54, sm: 79, lg: 79 },
                  width: { xs: 84, sm: 112, lg: 124 },
                  height: { xs: 84, sm: 112, lg: 124 },
                  display: 'grid',
                  placeItems: 'center',
                  color: 'secondary.main',
                  filter: 'drop-shadow(0 0 15px var(--ds-home-accent-glow))',
                }}
              >
                <Box sx={{ position: 'absolute', inset: 0 }}>
                  <CornerFrame />
                </Box>
                <SpeedSign size="72%" />
              </Box>
            </Box>

            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={{ xs: 1, sm: 0 }}
              sx={{
                position: 'relative',
                mt: 1.1,
                px: { xs: 1.1, sm: 1.5 },
                py: 1,
                minHeight: 49,
                alignItems: { sm: 'center' },
                justifyContent: 'space-between',
                border: '1px solid var(--ds-hero-border)',
                borderRadius: 2,
                bgcolor: 'var(--ds-hero-surface-muted)',
              }}
            >
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <Box sx={{ width: 29, height: 29, display: 'grid', placeItems: 'center', borderRadius: 1, color: 'secondary.main', bgcolor: 'var(--ds-hero-accent-soft)' }}>
                  <Icon name="spark" size={17} />
                </Box>
                <Box>
                  <Typography sx={{ fontSize: 12, fontWeight: 600 }}>Демонстраційний інтерфейс</Typography>
                  <Typography sx={{ fontSize: 10, color: 'var(--ds-hero-text-secondary)' }}>Векторна ілюстрація · без AI-запиту</Typography>
                </Box>
              </Stack>
              <Button
                onClick={() => navigate('/recognition')}
                size="small"
                variant="outlined"
                endIcon={<Icon name="arrow" size={15} />}
                sx={{ minHeight: 32, px: 1.2, fontSize: 12, color: 'var(--ds-hero-text)', borderColor: 'var(--ds-hero-border)', '&:hover': { borderColor: 'secondary.main' } }}
              >
                Спробувати
              </Button>
            </Stack>
          </Card>
        </Box>
      </Container>

      <Container maxWidth="xl" sx={{ px: { xs: 2.5, sm: 3.5, lg: 4.5 }, pb: { xs: 3, lg: 3.5 } }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' }, gap: { xs: 1.2, sm: 1.5, lg: 1.8 } }}>
          <MetricCard label="Класи GTSRB" value="43" helper="Дорожні знаки" icon="grid" />
          <MetricCard label="Тестова точність CNN" value={`${(modelEvaluation.models[0].accuracy * 100).toFixed(2)}%`} helper="Офіційний тест · 12 630 зображень" icon="accuracy" accent="primary" />
          <MetricCard label="Вхідне зображення" value="64 × 64" helper="RGB · Custom CNN" icon="image" />
          <MetricCard label="Інференс" value="ONNX" helper="Модель виконується на сервері" icon="model" />
        </Box>
      </Container>
    </Box>
  )
}

function RoadScene() {
  return (
    <svg className="home-sign-scene" viewBox="0 0 800 440" role="img" aria-label="Векторна ілюстрація дороги та навколишнього ландшафту">
      <defs>
        <linearGradient id="scene-sky" x1="0" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor="#526F82" />
          <stop offset="0.48" stopColor="#91A9B2" />
          <stop offset="1" stopColor="#D0D9D4" />
        </linearGradient>
        <linearGradient id="scene-road" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4A5960" />
          <stop offset="1" stopColor="#202A31" />
        </linearGradient>
        <linearGradient id="scene-shade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#07131D" stopOpacity=".13" />
          <stop offset=".62" stopColor="#07131D" stopOpacity=".02" />
          <stop offset="1" stopColor="#07131D" stopOpacity=".24" />
        </linearGradient>
      </defs>
      <rect width="800" height="440" fill="url(#scene-sky)" />
      <path d="M0 150 98 72l78 63 84-87 119 111 88-71 101 74 77-67 155 79v132H0Z" fill="#627D82" opacity=".8" />
      <path d="m0 194 104-89 66 64 91-106 90 108 82-52 90 78 90-91 187 97v123H0Z" fill="#405E5B" />
      <path d="M0 202c99-27 192-3 282 22 107 30 180 33 279-10 87-38 159-30 239-7v128H0Z" fill="#2B554C" />
      <path d="M0 239c124-20 235 12 330 41 98 30 191 20 279-15 80-31 137-28 191-17v130H0Z" fill="#203D37" />
      <g fill="#18332F">
        <path d="m16 220 38-105 38 105Zm16-72h44v8H32Zm-5 30h54v8H27Z" />
        <path d="m92 241 33-93 34 93Zm13-63h40v8h-40Zm-4 27h48v8h-48Z" />
        <path d="m668 242 38-112 39 112Zm16-75h45v8h-45Zm-5 32h55v8h-55Z" />
        <path d="m728 222 33-97 34 97Zm13-67h40v8h-40Zm-4 28h48v8h-48Z" />
      </g>
      <path d="M0 289c159-12 248 7 326 46 79 39 137 52 214 55 98 5 163-11 260-47v97H0Z" fill="#19242B" />
      <path d="M0 320c159-17 247 3 322 41 72 37 135 59 213 62 104 4 169-17 265-53" fill="none" stroke="url(#scene-road)" strokeWidth="116" />
      <path d="M0 320c159-17 247 3 322 41 72 37 135 59 213 62 104 4 169-17 265-53" fill="none" stroke="#D8DDDA" strokeWidth="3" opacity=".65" />
      <path d="M306 350c30 17 51 31 73 46m28 15 31 12m48 2 32-1" fill="none" stroke="#E8E9E4" strokeWidth="6" strokeLinecap="round" strokeDasharray="22 23" />
      <path d="M0 369c159-17 247 3 322 41 72 37 135 59 213 62 104 4 169-17 265-53" fill="none" stroke="#B5C4C7" strokeWidth="5" opacity=".75" />
      <rect width="800" height="440" fill="url(#scene-shade)" />
    </svg>
  )
}

function SpeedSign({ size }: { size: number | string }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 64 64">
      <circle cx="32" cy="32" r="29" fill="#E33138" stroke="#F4F7F9" strokeWidth="2" />
      <circle cx="32" cy="32" r="22.5" fill="#FCFDFC" />
      <text x="32" y="40" textAnchor="middle" fill="#111923" fontFamily="Inter, Arial, sans-serif" fontSize="21" fontWeight="700">50</text>
    </svg>
  )
}

function CornerFrame() {
  return (
    <svg aria-hidden="true" width="100%" height="100%" viewBox="0 0 112 112" fill="none">
      <path d="M14 37V19q0-5 5-5h18M75 14h18q5 0 5 5v18M98 75v18q0 5-5 5H75M37 98H19q-5 0-5-5V75" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

function Footer() {
  return (
    <Box component="footer" sx={{ borderTop: '1px solid', borderColor: 'divider', py: 3 }}>
      <Container maxWidth="xl" sx={{ px: { xs: 2.5, md: 4 }, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', gap: 1 }}>
        <Typography sx={{ fontWeight: 850 }}>DriveSmart <Box component="span" sx={{ color: 'secondary.main' }}>AI</Box></Typography>
        <Typography variant="caption" color="text.secondary">Навчальний продукт · GTSRB · Інформаційний характер прогнозів</Typography>
      </Container>
    </Box>
  )
}

function PlaceholderPage() {
  return (
    <Container maxWidth="sm" sx={{ py: 8 }}>
      <Card variant="outlined"><CardContent sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h4" sx={{ mb: 1 }}>Сторінку не знайдено</Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>Перевірте адресу або поверніться на головну.</Typography>
        <Button component={Link} to="/" variant="contained">На головну</Button>
      </CardContent></Card>
    </Container>
  )
}
