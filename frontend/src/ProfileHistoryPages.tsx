import { useEffect, useState } from 'react'
import { Alert, Box, Button, Card, CardContent, CircularProgress, Container, Pagination, Stack, Typography } from '@mui/material'
import { deleteHistory, getHistory, getProfile, type HistoryItem, type HistoryPage } from './api/history'
import type { UserProfile } from './api/auth'
import { useAuth } from './AuthContext'
import { GoogleSignInButton } from './GoogleSignInButton'

export function ProfilePage() {
  const { user, logout, linkGoogle } = useAuth()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [googleLinked, setGoogleLinked] = useState(false)

  useEffect(() => {
    getProfile().then(setProfile).catch(() => setError('Не вдалося завантажити профіль.')).finally(() => setLoading(false))
  }, [])

  if (loading) return <Container sx={{ py: 8, textAlign: 'center' }}><CircularProgress /></Container>
  if (error) return <Container sx={{ py: 6 }}><Alert severity="error">{error}</Alert></Container>
  if (!profile) return null

  const submitGoogleLink = async (credential: string) => {
    await linkGoogle(credential)
    setGoogleLinked(true)
  }

  return (
    <Container maxWidth="sm" sx={{ py: { xs: 5, md: 9 } }}>
      <Card variant="outlined"><CardContent sx={{ p: { xs: 3, md: 5 } }}>
        <Typography variant="h4" sx={{ mb: 3, fontWeight: 800 }}>Мій профіль</Typography>
        <Stack spacing={2}>
          <Typography><strong>Імʼя:</strong> {profile.displayName}</Typography>
          <Typography><strong>Email:</strong> {profile.email}</Typography>
          <Typography><strong>Дата реєстрації:</strong> {new Date(profile.createdAt).toLocaleString()}</Typography>
          <Typography><strong>Кількість розпізнавань:</strong> {profile.predictionCount}</Typography>
          <Button variant="outlined" color="error" onClick={logout}>Вийти</Button>
        </Stack>
        {user && <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>Активна сесія: {user.email}</Typography>}
        <Box sx={{ mt: 4, pt: 3, borderTop: '1px solid', borderColor: 'divider' }}>
          <Typography variant="h6" sx={{ mb: 2 }}>Підключені способи входу</Typography>
          <Stack spacing={1}>
            {user?.passwordLoginEnabled && <Typography>Email і пароль</Typography>}
            {user?.googleConnected && <Typography>Google</Typography>}
            {!user?.googleConnected && (
              <>
                <Typography color="text.secondary">Щоб підключити Google до цього профілю, підтвердьте той самий email у Google.</Typography>
                <GoogleSignInButton buttonText="continue_with" onCredential={submitGoogleLink} />
              </>
            )}
            {googleLinked && <Alert severity="success">Google підключено до профілю.</Alert>}
          </Stack>
        </Box>
      </CardContent></Card>
    </Container>
  )
}

export function HistoryPageView() {
  const [data, setData] = useState<HistoryPage | null>(null)
  const [page, setPage] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = (nextPage: number) => {
    setLoading(true)
    setError(null)
    getHistory(nextPage)
      .then((result) => { setData(result); setPage(result.page) })
      .catch(() => setError('Не вдалося завантажити історію.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load(0) }, [])

  const remove = async (id: number) => {
    try {
      await deleteHistory(id)
      load(page)
    } catch {
      setError('Не вдалося видалити запис.')
    }
  }

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 5, md: 9 } }}>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 800 }}>Історія розпізнавань</Typography>
      {loading && <CircularProgress />}
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {!loading && data && data.content.length === 0 && <Card variant="outlined"><CardContent><Typography>Історія порожня. Розпізнайте перший знак!</Typography></CardContent></Card>}
      <Stack spacing={2}>
        {data?.content.map((item) => <HistoryCard key={item.id} item={item} onDelete={remove} />)}
      </Stack>
      {data && data.totalPages > 1 && (
        <Pagination sx={{ mt: 3 }} count={data.totalPages} page={page + 1} onChange={(_, value) => load(value - 1)} />
      )}
    </Container>
  )
}

function HistoryCard({ item, onDelete }: { item: HistoryItem; onDelete: (id: number) => void }) {
  const [showTop, setShowTop] = useState(false)
  return (
    <Card variant="outlined"><CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
      <Stack spacing={1.5}>
        <Box>
          <Typography variant="h6">{item.label}</Typography>
          <Typography color="text.secondary">Class ID: {item.classId} · Confidence: {(item.confidence <= 1 ? item.confidence * 100 : item.confidence).toFixed(2)}%</Typography>
          <Typography color="text.secondary">{new Date(item.createdAt).toLocaleString()}</Typography>
          <Typography variant="body2" sx={{ mt: 1 }}>Файл: {item.originalFilename}</Typography>
        </Box>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
          <Button variant="outlined" onClick={() => setShowTop((value) => !value)}>{showTop ? 'Сховати top-3' : 'Показати top-3'}</Button>
          <Button variant="outlined" color="error" onClick={() => onDelete(item.id)}>Видалити</Button>
        </Stack>
        {showTop && <Stack spacing={0.5}>{item.topPredictions.map((prediction) => (
          <Typography key={`${item.id}-${prediction.classId}`}>{prediction.label} · {(prediction.confidence <= 1 ? prediction.confidence * 100 : prediction.confidence).toFixed(2)}%</Typography>
        ))}</Stack>}
      </Stack>
    </CardContent></Card>
  )
}
