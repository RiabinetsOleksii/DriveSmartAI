import { useEffect, useMemo, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  Divider,
  LinearProgress,
  Stack,
  Typography,
} from '@mui/material'
import { getHistory, getProfile, type HistoryPage } from './api/history'
import type { UserProfile } from './api/auth'
import { loadAttempts, summarizeAttempts, type LearningAttempt } from './learning'
import { useAuth } from './auth-context'
import { EmptyState, MetricCard, PageIntro } from './DesignSystem'

function confidenceValue(value: number): number {
  return value <= 1 ? value * 100 : value
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Не вдалося завантажити дані кабінету.'
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [history, setHistory] = useState<HistoryPage | null>(null)
  const [activityAnchor, setActivityAnchor] = useState<number | null>(null)
  const [attempts, setAttempts] = useState<LearningAttempt[]>([])
  const [trainingLoadError, setTrainingLoadError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let active = true
    Promise.all([getProfile(), getHistory(0, 20)])
      .then(([profileResult, historyResult]) => {
        if (!active) return
        setProfile(profileResult)
        setHistory(historyResult)
        const anchor = new Date()
        anchor.setHours(0, 0, 0, 0)
        setActivityAnchor(anchor.getTime())
        try {
          setAttempts(loadAttempts(window.localStorage))
          setTrainingLoadError(null)
        } catch {
          setAttempts([])
          setTrainingLoadError('Не вдалося прочитати локальну історію тренувань.')
        }
        setError(null)
      })
      .catch((caught: unknown) => {
        if (active) setError(getErrorMessage(caught))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [refreshKey])

  const training = useMemo(() => summarizeAttempts(attempts), [attempts])
  const recent = history?.content ?? []
  const averageConfidence = recent.length
    ? recent.reduce((sum, item) => sum + confidenceValue(item.confidence), 0) / recent.length
    : null
  const topSigns = useMemo(() => {
    const signCounts = (history?.content ?? []).reduce<Map<number, { label: string; count: number }>>((counts, item) => {
      const current = counts.get(item.classId)
      counts.set(item.classId, { label: item.label, count: (current?.count ?? 0) + 1 })
      return counts
    }, new Map())
    return [...signCounts.values()].sort((left, right) => right.count - left.count).slice(0, 5)
  }, [history])
  const activity = useMemo(() => {
    if (activityAnchor === null) return []
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(activityAnchor)
      date.setDate(date.getDate() - (6 - index))
      return { date, label: date.toLocaleDateString('uk-UA', { weekday: 'short' }), count: 0 }
    })
    for (const item of history?.content ?? []) {
      const createdAt = new Date(item.createdAt)
      if (!Number.isFinite(createdAt.getTime())) continue
      const day = days.find(({ date }) => date.toDateString() === createdAt.toDateString())
      if (day) day.count += 1
    }
    return days
  }, [activityAnchor, history])
  const peakActivity = Math.max(0, ...activity.map(({ count }) => count))

  const retry = () => {
    setError(null)
    setLoading(true)
    setRefreshKey((key) => key + 1)
  }

  if (loading) {
    return (
      <Container maxWidth="xl" sx={{ py: { xs: 3.5, md: 6 }, px: { xs: 2, sm: 3 } }}>
        <PageIntro eyebrow="ОСОБИСТИЙ ПРОСТІР" title="Аналітика активності" description="Завантажуємо ваші розпізнавання та локальні результати тренувань." />
        <Box sx={{ minHeight: 260, display: 'grid', placeItems: 'center' }}>
          <CircularProgress color="secondary" aria-label="Завантаження аналітики" />
        </Box>
      </Container>
    )
  }

  if (error && (!profile || !history)) {
    return (
      <Container maxWidth="xl" sx={{ py: { xs: 3.5, md: 6 }, px: { xs: 2, sm: 3 } }}>
        <PageIntro eyebrow="ОСОБИСТИЙ ПРОСТІР" title="Аналітика активності" description="Показники формуються лише з ваших збережених записів." />
        <Alert
          severity="error"
          action={<Button color="inherit" size="small" onClick={retry}>Повторити</Button>}
        >
          {error}
        </Alert>
      </Container>
    )
  }

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 3.5, md: 6 }, px: { xs: 2, sm: 3 } }}>
      <PageIntro
        eyebrow="ОСОБИСТИЙ ПРОСТІР"
        title={`Вітаємо, ${profile?.displayName || user?.displayName || 'користувачу'}`}
        description="Зведення ваших збережених розпізнавань і тренувань на цьому пристрої."
        action={<Button variant="outlined" onClick={retry} disabled={loading}>Оновити дані</Button>}
      />
      {error && <Alert severity="warning" sx={{ mb: 2.5 }}>{error}</Alert>}
      {trainingLoadError && <Alert severity="warning" sx={{ mb: 2.5 }}>{trainingLoadError} Дані розпізнавань завантажено окремо.</Alert>}

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', xl: 'repeat(4, minmax(0, 1fr))' }, gap: 1.5, mb: 2.5 }}>
        <MetricCard label="Розпізнавань в акаунті" value={String(profile?.predictionCount ?? 0)} helper="За весь час" icon="history" />
        <MetricCard label="Середня впевненість" value={averageConfidence === null ? '—' : `${averageConfidence.toFixed(1)}%`} helper="За останніми 20 записами" icon="accuracy" accent="primary" />
        <MetricCard label="Спроби тренування" value={trainingLoadError ? '—' : String(training.count)} helper={trainingLoadError ? 'Дані недоступні' : 'Локально на цьому пристрої'} icon="training" />
        <MetricCard label="Середній результат" value={trainingLoadError ? '—' : training.average === null ? '—' : `${training.average}%`} helper={trainingLoadError ? 'Дані недоступні' : 'За завершеними спробами'} icon="chart" accent="primary" />
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1.35fr) minmax(300px, 0.65fr)' }, gap: 2 }}>
        <Card variant="outlined" sx={{ minWidth: 0, background: 'var(--ds-card-gradient)' }}>
          <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 1 }}>
              <Box sx={{ width: 38, height: 38, display: 'grid', placeItems: 'center', borderRadius: 2, color: 'secondary.main', bgcolor: 'var(--ds-accent-soft)' }}>
                <Typography aria-hidden="true" sx={{ fontSize: 12, fontWeight: 700 }}>7 дн.</Typography>
              </Box>
              <Box>
                <Typography variant="h6">Активність розпізнавань</Typography>
                <Typography variant="caption" color="text.secondary">Останні 20 записів історії · за днями</Typography>
              </Box>
            </Stack>
            <Divider sx={{ my: 2 }} />
            {recent.length === 0 ? (
              <EmptyState
                icon="activity"
                title="Поки немає активності"
                description="Коли ви розпізнаєте перший знак, тут з’явиться графік ваших записів."
                action={<Button component={RouterLink} to="/recognition" variant="contained">Розпізнати знак</Button>}
              />
            ) : (
              <Box
                role="img"
                aria-label={`Графік розпізнавань за останні сім днів. Усього ${recent.length} останніх записів.`}
                sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: { xs: 0.75, sm: 1.5 }, alignItems: 'end', minHeight: 190, pt: 2 }}
              >
                {activity.map(({ date, label, count }) => (
                  <Box key={date.toISOString()} sx={{ minWidth: 0, textAlign: 'center' }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.75 }}>{count || ''}</Typography>
                    <Box sx={{ height: 116, display: 'flex', alignItems: 'flex-end' }}>
                      <Box
                        title={`${date.toLocaleDateString('uk-UA')}: ${count} розпізнавань`}
                        sx={{
                          width: '100%',
                          minHeight: 5,
                          height: count ? `${Math.max(14, (count / peakActivity) * 100)}%` : '4px',
                          borderRadius: '8px 8px 3px 3px',
                          background: count ? 'var(--ds-chart-active)' : 'var(--ds-progress-track)',
                        }}
                      />
                    </Box>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1, overflowWrap: 'anywhere' }}>{label}</Typography>
                  </Box>
                ))}
              </Box>
            )}
          </CardContent>
        </Card>

        <Card variant="outlined" sx={{ minWidth: 0, background: 'var(--ds-card-gradient)' }}>
          <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
            <Typography variant="h6">Найчастіші знаки</Typography>
            <Typography variant="caption" color="text.secondary">За останніми 20 записами історії</Typography>
            <Divider sx={{ my: 2 }} />
            {topSigns.length === 0 ? (
              <EmptyState
                icon="sign"
                title="Ще немає розпізнань"
                description="Ваші найчастіші класи з’являться після збереження перших результатів."
              />
            ) : (
              <Stack spacing={2}>
                {topSigns.map(({ label, count }) => (
                  <Box key={label}>
                    <Stack direction="row" spacing={1} sx={{ justifyContent: 'space-between', mb: 0.75 }}>
                      <Typography variant="body2" sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>{label}</Typography>
                      <Typography variant="body2" color="secondary.main" sx={{ fontWeight: 600, flexShrink: 0 }}>{count}</Typography>
                    </Stack>
                    <LinearProgress variant="determinate" value={(count / recent.length) * 100} color="secondary" sx={{ height: 6 }} />
                  </Box>
                ))}
              </Stack>
            )}
          </CardContent>
        </Card>
      </Box>

      <Card variant="outlined" sx={{ mt: 2, background: 'var(--ds-card-gradient)' }}>
        <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' } }}>
            <Box>
              <Typography variant="h6">Швидкі дії</Typography>
              <Typography variant="body2" color="text.secondary">Тренувальні спроби зберігаються окремо в пам’яті цього пристрою.</Typography>
            </Box>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
              <Button component={RouterLink} to="/recognition" variant="contained">Розпізнати знак</Button>
              <Button component={RouterLink} to="/tests" variant="outlined">Пройти тренування</Button>
              <Button component={RouterLink} to="/history" variant="outlined">Відкрити історію</Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>
    </Container>
  )
}
