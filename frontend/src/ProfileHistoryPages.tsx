import { useEffect, useMemo, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  FormControl,
  InputAdornment,
  InputLabel,
  LinearProgress,
  MenuItem,
  Pagination,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { deleteHistory, getHistory, getProfile, type HistoryItem, type HistoryPage } from './api/history'
import type { UserProfile } from './api/auth'
import { useAuth } from './auth-context'
import { GoogleSignInButton } from './GoogleSignInButton'
import { EmptyState, PageIntro, ProductIcon } from './DesignSystem'

export function ProfilePage() {
  const { user, logout, linkGoogle } = useAuth()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [googleLinked, setGoogleLinked] = useState(false)

  useEffect(() => {
    let active = true
    getProfile()
      .then((result) => { if (active) setProfile(result) })
      .catch(() => { if (active) setError('Не вдалося завантажити профіль. Спробуйте оновити сторінку.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const submitGoogleLink = async (credential: string) => {
    await linkGoogle(credential)
    setGoogleLinked(true)
  }

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3.5, md: 6 }, px: { xs: 2, sm: 3 } }}>
      <PageIntro
        eyebrow="ОСОБИСТИЙ ПРОСТІР"
        title="Мій профіль"
        description="Керуйте інформацією акаунта та підключеними способами входу."
      />
      {loading ? (
        <Box sx={{ minHeight: 240, display: 'grid', placeItems: 'center' }}>
          <CircularProgress color="secondary" aria-label="Завантаження профілю" />
        </Box>
      ) : error ? (
        <Alert severity="error" role="alert">{error}</Alert>
      ) : profile ? (
        <>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1.15fr) minmax(280px, 0.85fr)' }, gap: 2, alignItems: 'start' }}>
            <Card variant="outlined" sx={{ background: 'var(--ds-card-gradient)' }}>
              <CardContent sx={{ p: { xs: 2.25, sm: 3 } }}>
                <Stack direction="row" spacing={2} sx={{ alignItems: 'center', mb: 3 }}>
                  <Avatar sx={{ width: 58, height: 58, bgcolor: 'var(--ds-accent-soft)', color: 'secondary.main', fontSize: 24, fontWeight: 700 }}>
                    {profile.displayName.trim().charAt(0).toLocaleUpperCase('uk-UA') || 'D'}
                  </Avatar>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="h5" sx={{ overflowWrap: 'anywhere' }}>{profile.displayName}</Typography>
                    <Typography color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>{profile.email}</Typography>
                  </Box>
                </Stack>
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
                  <ProfileFact label="Дата реєстрації" value={formatDate(profile.createdAt)} />
                  <ProfileFact label="Збережені розпізнавання" value={String(profile.predictionCount)} />
                </Box>
                {user && user.email !== profile.email && (
                  <Alert severity="warning" sx={{ mt: 2 }}>Профіль і активна сесія мають різні адреси електронної пошти.</Alert>
                )}
              </CardContent>
            </Card>

            <Card variant="outlined" sx={{ background: 'var(--ds-card-gradient)' }}>
              <CardContent sx={{ p: { xs: 2.25, sm: 3 } }}>
                <Typography variant="h6">Способи входу</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
                  Підключені до цього акаунта методи автентифікації.
                </Typography>
                <Stack spacing={1}>
                  {user?.passwordLoginEnabled && <Chip icon={<ProductIcon name="lock" size={16} />} label="Електронна пошта та пароль" sx={{ alignSelf: 'flex-start' }} />}
                  {user?.googleConnected && <Chip icon={<ProductIcon name="check" size={16} />} label="Google підключено" color="success" sx={{ alignSelf: 'flex-start' }} />}
                  {!user?.passwordLoginEnabled && !user?.googleConnected && (
                    <Typography variant="body2" color="text.secondary">Немає даних про способи входу.</Typography>
                  )}
                  {!user?.googleConnected && (
                    <Box sx={{ pt: 1 }}>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                        Для підключення підтвердьте в Google ту саму адресу електронної пошти.
                      </Typography>
                      <GoogleSignInButton buttonText="continue_with" onCredential={submitGoogleLink} />
                    </Box>
                  )}
                  {googleLinked && <Alert severity="success">Google підключено до профілю.</Alert>}
                </Stack>
              </CardContent>
            </Card>
          </Box>
          <Box sx={{ mt: 2, display: 'flex', justifyContent: { xs: 'stretch', sm: 'flex-end' } }}>
            <Button onClick={logout} color="error" variant="outlined" startIcon={<ProductIcon name="logout" />}>
              Вийти з акаунта
            </Button>
          </Box>
        </>
      ) : null}
    </Container>
  )
}

function ProfileFact({ label, value }: { label: string; value: string }) {
  return (
    <Box sx={{ p: 1.75, minWidth: 0, border: '1px solid', borderColor: 'divider', borderRadius: 2.5, bgcolor: 'var(--ds-input-background)' }}>
      <Typography variant="caption" color="text.secondary">{label}</Typography>
      <Typography sx={{ mt: 0.5, fontWeight: 600, overflowWrap: 'anywhere' }}>{value}</Typography>
    </Box>
  )
}

export function HistoryPageView() {
  const [data, setData] = useState<HistoryPage | null>(null)
  const [page, setPage] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [query, setQuery] = useState('')
  const [timeFilter, setTimeFilter] = useState<'all' | '7' | '30'>('all')
  const [filterAnchor, setFilterAnchor] = useState(0)
  const [sortBy, setSortBy] = useState<'newest' | 'confidence' | 'class'>('newest')

  useEffect(() => {
    let active = true
    getHistory(0)
      .then((result) => {
        if (!active) return
        setData(result)
        setPage(result.page)
      })
      .catch(() => { if (active) setError('Не вдалося завантажити історію. Перевірте з’єднання та спробуйте ще раз.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const loadPage = async (nextPage: number) => {
    setLoading(true)
    setError(null)
    try {
      const result = await getHistory(nextPage)
      setData(result)
      setPage(result.page)
    } catch {
      setError('Не вдалося завантажити вибрану сторінку історії.')
    } finally {
      setLoading(false)
    }
  }

  const remove = async (id: number) => {
    setDeletingId(id)
    setError(null)
    try {
      await deleteHistory(id)
      const nextPage = data && data.content.length === 1 && page > 0 ? page - 1 : page
      await loadPage(nextPage)
    } catch {
      setError('Не вдалося видалити запис. Спробуйте ще раз.')
    } finally {
      setDeletingId(null)
    }
  }

  const visibleItems = useMemo(() => {
    const records = data?.content ?? []
    const normalizedQuery = query.trim().toLocaleLowerCase('uk-UA')
    const cutoff = timeFilter === 'all' ? null : filterAnchor - Number(timeFilter) * 24 * 60 * 60 * 1000
    return records
      .filter((item) => {
        const searchable = `${item.label} ${item.originalFilename} ${item.classId}`.toLocaleLowerCase('uk-UA')
        const createdAt = new Date(item.createdAt).getTime()
        return (!normalizedQuery || searchable.includes(normalizedQuery))
          && (cutoff === null || (Number.isFinite(createdAt) && createdAt >= cutoff))
      })
      .sort((left, right) => {
        if (sortBy === 'confidence') return confidencePercent(right.confidence) - confidencePercent(left.confidence)
        if (sortBy === 'class') return left.classId - right.classId
        return new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime()
      })
  }, [data, filterAnchor, query, sortBy, timeFilter])

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 3.5, md: 6 }, px: { xs: 2, sm: 3 } }}>
      <PageIntro
        eyebrow="ОСОБИСТИЙ ПРОСТІР"
        title="Історія розпізнавань"
        description="Переглядайте збережені результати та деталі прогнозів. Пошук і сортування застосовуються до поточної сторінки."
        action={<Button variant="outlined" onClick={() => loadPage(page)} disabled={loading}>Оновити</Button>}
      />
      {error && <Alert severity="error" role="alert" sx={{ mb: 2 }}>{error}</Alert>}
      {data && data.content.length > 0 && (
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} sx={{ mb: 2, alignItems: { md: 'center' } }}>
          <TextField
            fullWidth
            label="Пошук у поточній сторінці"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            slotProps={{ input: { startAdornment: <InputAdornment position="start"><ProductIcon name="search" /></InputAdornment> } }}
            sx={{ flex: 1 }}
          />
          <FormControl sx={{ minWidth: { xs: '100%', md: 180 } }}>
            <InputLabel id="history-time-filter-label">Період</InputLabel>
            <Select
              labelId="history-time-filter-label"
              value={timeFilter}
              label="Період"
              onChange={(event) => {
                setTimeFilter(event.target.value as 'all' | '7' | '30')
                setFilterAnchor(Date.now())
              }}
            >
              <MenuItem value="all">Увесь період</MenuItem>
              <MenuItem value="7">Останні 7 днів</MenuItem>
              <MenuItem value="30">Останні 30 днів</MenuItem>
            </Select>
          </FormControl>
          <FormControl sx={{ minWidth: { xs: '100%', md: 210 } }}>
            <InputLabel id="history-sort-label">Сортування</InputLabel>
            <Select
              labelId="history-sort-label"
              value={sortBy}
              label="Сортування"
              onChange={(event) => setSortBy(event.target.value as 'newest' | 'confidence' | 'class')}
            >
              <MenuItem value="newest">Спочатку нові</MenuItem>
              <MenuItem value="confidence">За впевненістю</MenuItem>
              <MenuItem value="class">За ID класу</MenuItem>
            </Select>
          </FormControl>
        </Stack>
      )}
      {loading && (
        <Box sx={{ py: 4, display: 'grid', placeItems: 'center' }}>
          <CircularProgress color="secondary" aria-label="Завантаження історії" />
        </Box>
      )}
      {!loading && data?.content.length === 0 && (
        <EmptyState
          icon="history"
          title="Історія поки порожня"
          description="Після першого розпізнавання збережений результат з’явиться тут."
          action={<Button component={RouterLink} to="/recognition" variant="contained">Розпізнати знак</Button>}
        />
      )}
      {!loading && data && data.content.length > 0 && visibleItems.length === 0 && (
        <EmptyState
          icon="search"
          title="Нічого не знайдено"
          description="Спробуйте змінити пошуковий запит або вибрати інший період."
          action={<Button variant="outlined" onClick={() => { setQuery(''); setTimeFilter('all'); setFilterAnchor(0) }}>Скинути фільтри</Button>}
        />
      )}
      {!loading && (
        <Stack spacing={1.5}>
          {visibleItems.map((item) => (
            <HistoryCard key={item.id} item={item} deleting={deletingId === item.id} onDelete={remove} />
          ))}
        </Stack>
      )}
      {data && data.totalPages > 1 && (
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 3, alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant="body2" color="text.secondary">Сторінка {page + 1} з {data.totalPages}</Typography>
          <Pagination count={data.totalPages} page={page + 1} onChange={(_, value) => loadPage(value - 1)} disabled={loading} />
        </Stack>
      )}
    </Container>
  )
}

function HistoryCard({ item, deleting, onDelete }: { item: HistoryItem; deleting: boolean; onDelete: (id: number) => void }) {
  const [showTop, setShowTop] = useState(false)
  const confidence = confidencePercent(item.confidence)
  return (
    <Card variant="outlined" sx={{ minWidth: 0, background: 'var(--ds-card-gradient)', transition: 'border-color 160ms ease', '&:hover': { borderColor: 'var(--ds-accent-border)' } }}>
      <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1.4fr) minmax(180px, 0.6fr) auto' }, gap: { xs: 1.5, md: 2 }, alignItems: 'center' }}>
          <Box sx={{ minWidth: 0 }}>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 0.75, flexWrap: 'wrap' }}>
              <Typography variant="h6" sx={{ overflowWrap: 'anywhere' }}>{item.label}</Typography>
              <Chip size="small" label={`Клас ${item.classId}`} variant="outlined" />
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>{item.originalFilename}</Typography>
            <Typography variant="caption" color="text.secondary">{formatDate(item.createdAt)}</Typography>
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Stack direction="row" spacing={1} sx={{ justifyContent: 'space-between', mb: 0.75 }}>
              <Typography variant="body2" color="text.secondary">Впевненість</Typography>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>{confidence.toFixed(2)}%</Typography>
            </Stack>
            <LinearProgress variant="determinate" value={Math.min(100, Math.max(0, confidence))} color="secondary" sx={{ height: 7, borderRadius: 5 }} />
          </Box>
          <Stack direction="row" spacing={1} sx={{ justifyContent: { xs: 'flex-start', md: 'flex-end' }, flexWrap: 'wrap' }}>
            <Button size="small" variant="outlined" onClick={() => setShowTop((value) => !value)}>
              {showTop ? 'Сховати top-3' : 'Показати top-3'}
            </Button>
            <Button size="small" color="error" variant="outlined" disabled={deleting} onClick={() => onDelete(item.id)} startIcon={deleting ? <CircularProgress size={15} /> : <ProductIcon name="trash" size={17} />}>
              {deleting ? 'Видаляємо' : 'Видалити'}
            </Button>
          </Stack>
        </Box>
        {showTop && (
          <Box sx={{ mt: 2, pt: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>Альтернативні передбачення</Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
              {item.topPredictions.map((prediction) => (
                <Chip
                  key={`${item.id}-${prediction.classId}`}
                  variant="outlined"
                  label={`${prediction.label} · ${confidencePercent(prediction.confidence).toFixed(2)}%`}
                  sx={{ maxWidth: '100%', '& .MuiChip-label': { overflowWrap: 'anywhere', whiteSpace: 'normal' } }}
                />
              ))}
            </Stack>
          </Box>
        )}
      </CardContent>
    </Card>
  )
}

function confidencePercent(value: number): number {
  return value <= 1 ? value * 100 : value
}

function formatDate(value: string): string {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Дата недоступна' : date.toLocaleString('uk-UA')
}
