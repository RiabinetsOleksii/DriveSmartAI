import { useEffect, useRef, useState, type DragEvent, type KeyboardEvent } from 'react'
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
import type { PredictionResponse } from './api/prediction'
import { predictSign } from './api/prediction'
import { formatFileSize, validateImageFile } from './recognitionValidation'
import { useAuth } from './auth-context'
import { Link as RouterLink } from 'react-router-dom'
import { EmptyState, PageIntro, ProductIcon } from './DesignSystem'

function confidencePercent(confidence: number): string {
  const percent = confidence <= 1 ? confidence * 100 : confidence
  return `${percent.toFixed(2)}%`
}

export default function RecognitionPage() {
  const { user } = useAuth()
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [dragActive, setDragActive] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<PredictionResponse | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  const selectFile = (selectedFile: File | undefined) => {
    if (loading) return
    const validationError = validateImageFile(selectedFile)
    setResult(null)
    setError(validationError)
    if (validationError || !selectedFile) {
      setFile(null)
      setPreviewUrl((current) => {
        if (current) URL.revokeObjectURL(current)
        return null
      })
      return
    }

    setFile(selectedFile)
    setPreviewUrl((current) => {
      if (current) URL.revokeObjectURL(current)
      return URL.createObjectURL(selectedFile)
    })
  }

  const removeFile = () => {
    if (loading) return
    setFile(null)
    setResult(null)
    setError(null)
    setPreviewUrl((current) => {
      if (current) URL.revokeObjectURL(current)
      return null
    })
    if (inputRef.current) inputRef.current.value = ''
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragActive(false)
    selectFile(event.dataTransfer.files[0])
  }

  const handleDropZoneKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      inputRef.current?.click()
    }
  }

  const recognize = async () => {
    if (!file || loading) return
    const validationError = validateImageFile(file)
    if (validationError) {
      setError(validationError)
      return
    }

    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const prediction = await predictSign(file)
      setResult({
        ...prediction,
        topPredictions: [...prediction.topPredictions].sort((a, b) => b.confidence - a.confidence),
      })
    } catch (caughtError: unknown) {
      if (caughtError && typeof caughtError === 'object' && 'message' in caughtError) {
        setError(String(caughtError.message))
      } else {
        setError('Сталася неочікувана помилка під час розпізнавання.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 3.5, md: 6 }, px: { xs: 2, sm: 3 } }}>
      <PageIntro
        eyebrow="РОЗПІЗНАВАННЯ"
        title="Аналіз дорожнього знака"
        description="Завантажте фотографію одного знака, щоб отримати передбачення справжньої ONNX-моделі на сервері."
      />

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1.05fr) minmax(0, 0.95fr)' }, gap: { xs: 2, md: 2.5 }, alignItems: 'stretch' }}>
        <Card variant="outlined" sx={{ minWidth: 0, background: 'var(--ds-card-gradient)' }}>
          <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 2.5 }}>
              <Box sx={{ width: 40, height: 40, display: 'grid', placeItems: 'center', borderRadius: 2, color: 'secondary.main', bgcolor: 'var(--ds-accent-soft)' }}>
                <ProductIcon name="upload" />
              </Box>
              <Box>
                <Typography variant="h6">Вхідне зображення</Typography>
                <Typography variant="caption" color="text.secondary">JPEG або PNG · до 5 МБ</Typography>
              </Box>
            </Stack>
            <Box
              role="button"
              tabIndex={loading ? -1 : 0}
              aria-label="Завантажити фотографію дорожнього знака"
              onKeyDown={handleDropZoneKeyDown}
              onDragEnter={(event) => { event.preventDefault(); if (!loading) setDragActive(true) }}
              onDragOver={(event) => event.preventDefault()}
              onDragLeave={(event) => { event.preventDefault(); setDragActive(false) }}
              onDrop={handleDrop}
              onClick={() => { if (!loading) inputRef.current?.click() }}
              sx={{
                minHeight: previewUrl ? 320 : 270,
                border: '1.5px dashed',
                borderColor: dragActive ? 'secondary.main' : 'var(--ds-border)',
                borderRadius: 3,
                background: dragActive ? 'var(--ds-accent-soft)' : 'var(--ds-input-background)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                cursor: loading ? 'default' : 'pointer',
                transition: 'border-color 180ms ease, background-color 180ms ease',
                '&:hover': { borderColor: 'secondary.main', backgroundColor: 'var(--ds-accent-soft)' },
                '&:focus-visible': { outline: '2px solid', outlineColor: 'secondary.main', outlineOffset: 3 },
              }}
            >
              <input
                ref={inputRef}
                hidden
                type="file"
                accept="image/jpeg,image/png"
                onChange={(event) => selectFile(event.target.files?.[0])}
              />
              {previewUrl && file ? (
                <Box component="img" src={previewUrl} alt={`Попередній перегляд: ${file.name}`} sx={{ width: '100%', height: 420, maxHeight: '45vh', objectFit: 'contain', p: 2 }} />
              ) : (
                <Stack spacing={1.5} sx={{ alignItems: 'center', px: 3, textAlign: 'center' }}>
                  <Box sx={{ width: 64, height: 64, borderRadius: '50%', display: 'grid', placeItems: 'center', backgroundColor: 'var(--ds-accent-soft)', color: 'secondary.main' }}>
                    <ProductIcon name="upload" size={28} />
                  </Box>
                  <Typography variant="h6">Перетягніть фото сюди</Typography>
                  <Typography color="text.secondary">або оберіть його з пристрою</Typography>
                  <Button
                    variant="contained"
                    onClick={(event) => {
                      event.stopPropagation()
                      inputRef.current?.click()
                    }}
                    startIcon={<ProductIcon name="image" />}
                    sx={{ mt: 1, minHeight: 44 }}
                  >
                    Обрати фотографію
                  </Button>
                  <Typography variant="caption" color="text.secondary">Файли залишаються на пристрої, доки ви не запустите розпізнавання.</Typography>
                </Stack>
              )}
            </Box>

            {file && (
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 2, justifyContent: 'space-between', alignItems: { xs: 'stretch', sm: 'center' } }}>
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{file.name}</Typography>
                  <Typography variant="body2" color="text.secondary">{formatFileSize(file.size)}</Typography>
                </Box>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ flexShrink: 0 }}>
                  <Button variant="outlined" onClick={() => inputRef.current?.click()} disabled={loading} sx={{ textTransform: 'none' }}>
                    Спробувати інше
                  </Button>
                  <Button color="inherit" onClick={removeFile} disabled={loading} sx={{ textTransform: 'none' }}>
                    Видалити фото
                  </Button>
                </Stack>
              </Stack>
            )}

            {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}

            <Button
              variant="contained"
              size="large"
              fullWidth
              onClick={recognize}
              disabled={!file || loading}
              sx={{ mt: 2.5, minHeight: 48, py: 1.25, fontSize: '0.95rem', fontWeight: 600 }}
              startIcon={loading ? <CircularProgress size={20} color="inherit" /> : undefined}
            >
              {loading ? 'Розпізнаємо знак…' : 'Розпізнати знак'}
            </Button>
          </CardContent>
        </Card>

        <Card variant="outlined" sx={{ minWidth: 0, minHeight: { md: 462 }, background: 'var(--ds-card-gradient)' }}>
          <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 2.5 }}>
              <Box sx={{ width: 40, height: 40, display: 'grid', placeItems: 'center', borderRadius: 2, color: 'primary.light', bgcolor: 'var(--ds-primary-soft)' }}>
                <ProductIcon name="accuracy" />
              </Box>
              <Box>
                <Typography variant="h6">Результат моделі</Typography>
                <Typography variant="caption" color="text.secondary">Справжня відповідь Backend · ONNX Runtime</Typography>
              </Box>
            </Stack>
            <Divider sx={{ mb: 2.5 }} />
            {!result && !loading && (
              <Box sx={{ minHeight: 330, display: 'grid', alignItems: 'center' }}>
                <EmptyState
                  icon="target"
                  title="Очікуємо на зображення"
                  description="Після завантаження фото та запуску аналізу тут з’являться клас, впевненість і альтернативні передбачення."
                />
              </Box>
            )}

            {loading && (
              <Stack spacing={2} sx={{ minHeight: 330, alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
                <CircularProgress size={48} color="secondary" />
                <Typography variant="h6">Аналізуємо зображення</Typography>
                <Typography color="text.secondary">Очікуємо відповідь ONNX-моделі</Typography>
              </Stack>
            )}

            {result && !loading && (
              <Stack spacing={2.5}>
                {user && result.historySaved && (
                  <Alert severity="success">Результат збережено у вашій історії.</Alert>
                )}
                {user && !result.historySaved && (
                  <Alert severity="warning">{result.historySaveError ?? 'Результат не вдалося зберегти в історії.'}</Alert>
                )}
                {!user && (
                  <Alert severity="info">
                    Щоб зберігати результати в історії, <RouterLink to="/register">створіть акаунт</RouterLink> або <RouterLink to="/login">увійдіть</RouterLink>.
                  </Alert>
                )}
                <Box>
                  <Stack direction="row" spacing={1} sx={{ justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', rowGap: 1 }}>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="overline" color="secondary.main" sx={{ letterSpacing: '0.12em' }}>ОСНОВНИЙ ПРОГНОЗ</Typography>
                      <Typography variant="h4" sx={{ mt: 0.5, fontSize: { xs: '1.4rem', sm: '1.75rem' }, overflowWrap: 'anywhere' }}>
                        {result.label}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>Клас GTSRB {result.classId}</Typography>
                    </Box>
                    <Typography variant="h4" color="secondary.main" sx={{ fontSize: { xs: '1.5rem', sm: '1.8rem' }, flexShrink: 0 }}>
                      {confidencePercent(result.confidence)}
                    </Typography>
                  </Stack>
                  <LinearProgress
                    variant="determinate"
                    value={Math.min(100, Math.max(0, result.confidence <= 1 ? result.confidence * 100 : result.confidence))}
                    aria-label={`Впевненість моделі: ${confidencePercent(result.confidence)}`}
                    color="secondary"
                    sx={{ mt: 1.5, height: 9, borderRadius: 8 }}
                  />
                  <Button
                    component={RouterLink}
                    to={`/catalog/${result.classId}`}
                    size="small"
                    variant="outlined"
                    startIcon={<ProductIcon name="book" size={17} />}
                    sx={{ mt: 1.5 }}
                  >
                    Відкрити знак у каталозі
                  </Button>
                </Box>

                <Box>
                  <Typography variant="subtitle1" sx={{ mb: 1.5, fontWeight: 600 }}>Альтернативні передбачення</Typography>
                  <Stack spacing={1.5}>
                    {result.topPredictions.filter((item) => item.classId !== result.classId).map((item, index) => {
                      const percent = item.confidence <= 1 ? item.confidence * 100 : item.confidence
                      return (
                        <Box key={`${item.classId}-${index}`}>
                          <Stack direction="row" spacing={1} sx={{ mb: 0.75, justifyContent: 'space-between', alignItems: 'baseline' }}>
                            <Typography sx={{ minWidth: 0, fontWeight: 500, overflowWrap: 'anywhere' }}>{item.label}</Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap', ml: 1 }}>
                              {confidencePercent(item.confidence)}
                            </Typography>
                          </Stack>
                          <LinearProgress
                            variant="determinate"
                            value={Math.min(100, Math.max(0, percent))}
                            aria-label={`${item.label}: ${confidencePercent(item.confidence)}`}
                            color="primary"
                            sx={{ height: 7, borderRadius: 4, backgroundColor: 'var(--ds-progress-track)', '& .MuiLinearProgress-bar': { borderRadius: 4 } }}
                          />
                        </Box>
                      )
                    })}
                  </Stack>
                </Box>

                <Alert severity="info">
                  Модель класифікує один дорожній знак. На складних або нечітких фотографіях прогноз може бути неточним.
                </Alert>
              </Stack>
            )}
          </CardContent>
        </Card>
      </Box>
    </Container>
  )
}
