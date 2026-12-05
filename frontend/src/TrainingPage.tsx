import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  LinearProgress,
  Paper,
  Radio,
  RadioGroup,
  FormControlLabel,
  Stack,
  Typography,
} from '@mui/material'
import { CATALOG_ROUTE } from './featureRoutes'
import { SignImage } from './SignImage'
import { EmptyState, MetricCard, PageIntro, ProductIcon } from './DesignSystem'
import {
  createQuizQuestions,
  gradeQuiz,
  loadAttempts,
  saveAttempt,
  summarizeAttempts,
  type LearningAttempt,
  type QuizQuestion,
} from './learning'
import { signCatalog } from './signCatalog'

type TrainingView = 'start' | 'quiz' | 'results'

export function TrainingPage() {
  const [searchParams] = useSearchParams()
  const classIdParam = searchParams.get('classId')
  const requestedClassId = classIdParam === null ? Number.NaN : Number(classIdParam)
  const focusedSign = Number.isInteger(requestedClassId)
    ? signCatalog.find(({ classId }) => classId === requestedClassId)
    : undefined
  const [questionCount, setQuestionCount] = useState(10)
  const [view, setView] = useState<TrainingView>('start')
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [questionIndex, setQuestionIndex] = useState(0)
  const [selectedClassId, setSelectedClassId] = useState<number | null>(null)
  const [answers, setAnswers] = useState<number[]>([])
  const [progress, setProgress] = useState(() => {
    try {
      return { attempts: loadAttempts(window.localStorage), error: null as string | null }
    } catch (error) {
      return {
        attempts: [] as LearningAttempt[],
        error: error instanceof Error ? error.message : 'Не вдалося прочитати локальну статистику.',
      }
    }
  })
  const [persistenceError, setPersistenceError] = useState<string | null>(null)

  const attempts = progress.attempts
  const storageError = progress.error
  const statistics = useMemo(() => summarizeAttempts(attempts), [attempts])
  const currentQuestion = questions[questionIndex]
  const currentAnswer = answers[questionIndex]

  function startQuiz() {
    setQuestions(createQuizQuestions(questionCount, Math.random, focusedSign?.classId))
    setAnswers([])
    setQuestionIndex(0)
    setSelectedClassId(null)
    setPersistenceError(null)
    setView('quiz')
  }

  function finishQuiz(finalAnswers: number[]) {
    const grade = gradeQuiz(questions, finalAnswers)
    const attempt: LearningAttempt = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      completedAt: new Date().toISOString(),
      questionCount: questions.length,
      ...grade,
      answers: questions.map((question, index) => ({
        classId: question.sign.classId,
        selectedClassId: finalAnswers[index],
      })),
    }
    try {
      setProgress({ attempts: saveAttempt(window.localStorage, attempt), error: null })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Не вдалося зберегти результат на цьому пристрої.'
      setProgress((current) => ({ ...current, error: message }))
      setPersistenceError(message)
    }
    setView('results')
  }

  function goToNextQuestion() {
    if (answers.length !== questionIndex + 1) return
    if (questionIndex === questions.length - 1) {
      finishQuiz(answers)
      return
    }
    setQuestionIndex((index) => index + 1)
    setSelectedClassId(null)
  }

  function confirmAnswer() {
    if (selectedClassId === null || answers.length !== questionIndex) return
    setAnswers([...answers, selectedClassId])
  }

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3.5, md: 6 }, px: { xs: 2, sm: 3 } }}>
      <PageIntro
        eyebrow="ТРЕНУВАННЯ"
        title="Перевірте знання знаків"
        description="Короткі тести за класами GTSRB із поясненням після кожної відповіді. Спроби зберігаються локально на цьому пристрої."
      />

      {(storageError || persistenceError) && (
        <Alert severity="warning" sx={{ mb: 2 }}>{storageError ?? persistenceError}</Alert>
      )}

      {view === 'start' && (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1.15fr) minmax(280px, 0.85fr)' }, gap: 2 }}>
          <Card variant="outlined" sx={{ background: 'var(--ds-card-gradient)' }}>
            <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
              <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 2 }}>
                <Box sx={{ width: 42, height: 42, display: 'grid', placeItems: 'center', borderRadius: 2, color: 'secondary.main', bgcolor: 'var(--ds-accent-soft)' }}>
                  <ProductIcon name="training" />
                </Box>
                <Box>
                  <Typography variant="h5">Нова спроба</Typography>
                  <Typography variant="body2" color="text.secondary">Оберіть довжину тесту</Typography>
                </Box>
              </Stack>
              <Typography color="text.secondary" sx={{ mb: 2.5, lineHeight: 1.65 }}>
                У тесті не повторюються знаки, а варіанти відповідей перемішуються. Пояснення з’явиться після кожної перевірки.
              </Typography>
              {focusedSign && (
                <Chip label={`Почнемо зі знака: ${focusedSign.nameUk}`} color="secondary" sx={{ mb: 2 }} />
              )}
              <Stack direction="row" spacing={1} sx={{ mb: 2.5 }}>
                {[5, 10, 20].map((count) => (
                  <Button
                    key={count}
                    variant={questionCount === count ? 'contained' : 'outlined'}
                    aria-pressed={questionCount === count}
                    onClick={() => setQuestionCount(count)}
                    sx={{ flex: 1, minHeight: 46 }}
                  >
                    {count} запитань
                  </Button>
                ))}
              </Stack>
              <Button variant="contained" size="large" onClick={startQuiz} endIcon={<ProductIcon name="arrow" />}>
                Почати тренування
              </Button>
            </CardContent>
          </Card>
          <Statistics attempts={attempts} statistics={statistics} />
        </Box>
      )}

      {view === 'quiz' && currentQuestion && (
        <QuizCard
          question={currentQuestion}
          questionIndex={questionIndex}
          total={questions.length}
          selectedClassId={selectedClassId}
          savedAnswer={currentAnswer}
          onSelect={setSelectedClassId}
          onConfirm={confirmAnswer}
          onContinue={goToNextQuestion}
        />
      )}

      {view === 'results' && (
        <ResultsView
          questions={questions}
          answers={answers}
          onRetry={startQuiz}
          attempts={attempts}
          statistics={statistics}
          persistenceError={persistenceError}
        />
      )}
    </Container>
  )
}

function QuizCard({
  question,
  questionIndex,
  total,
  selectedClassId,
  savedAnswer,
  onSelect,
  onConfirm,
  onContinue,
}: {
  question: QuizQuestion
  questionIndex: number
  total: number
  selectedClassId: number | null
  savedAnswer: number | undefined
  onSelect: (classId: number | null) => void
  onConfirm: () => void
  onContinue: () => void
}) {
  const answered = savedAnswer !== undefined
  const selection = answered ? savedAnswer : selectedClassId
  const correct = selection === question.sign.classId
  const [unavailableImagePath, setUnavailableImagePath] = useState<string | null>(null)
  const imageUnavailable = !question.sign.imagePath || unavailableImagePath === question.sign.imagePath

  return (
    <Card variant="outlined">
      <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
        <Stack direction="row" spacing={1} sx={{ mb: 1.5, justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
          <Typography variant="body2" color="text.secondary">Запитання {questionIndex + 1} із {total}</Typography>
          <Chip label={`Клас ${question.sign.classId}`} size="small" variant="outlined" />
        </Stack>
        <LinearProgress variant="determinate" value={((questionIndex + 1) / total) * 100} aria-label={`Прогрес тесту: запитання ${questionIndex + 1} із ${total}`} sx={{ mb: 2.5, height: 7, borderRadius: 4 }} />
        <Typography variant="h5" sx={{ mb: 2 }}>
          {!imageUnavailable
            ? 'Що означає цей дорожній знак?'
            : `Що означає знак «${question.sign.nameUk}»?`}
        </Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: imageUnavailable ? '1fr' : { xs: '1fr', md: 'minmax(220px, 0.82fr) minmax(0, 1.18fr)' }, gap: { xs: 2, md: 3 }, alignItems: 'start' }}>
          {!imageUnavailable && (
            <Box sx={{ maxWidth: 360, width: '100%', mx: 'auto' }}>
              <SignImage
                sign={question.sign}
                height={300}
                loading="eager"
                onUnavailable={() => setUnavailableImagePath(question.sign.imagePath)}
              />
            </Box>
          )}
          <Box sx={{ minWidth: 0 }}>
            <Typography color="text.secondary" sx={{ mb: 1.5 }}>Оберіть один варіант відповіді.</Typography>
            <RadioGroup
              aria-label="Варіанти відповіді"
              value={selection ?? ''}
              onChange={(event) => onSelect(Number(event.target.value))}
            >
              {question.options.map((option) => {
                const isCorrectOption = answered && option.isCorrect
                const isIncorrectSelection = answered && option.classId === selection && !option.isCorrect
                return (
                  <Paper
                    key={option.classId}
                    variant="outlined"
                    sx={{
                      mb: 1,
                      borderColor: isCorrectOption ? 'success.main' : isIncorrectSelection ? 'error.main' : 'divider',
                      bgcolor: isCorrectOption ? 'var(--ds-accent-soft)' : isIncorrectSelection ? 'var(--ds-error-soft)' : 'var(--ds-input-background)',
                      transition: 'border-color 160ms ease, background-color 160ms ease',
                    }}
                  >
                    <FormControlLabel
                      value={option.classId}
                      disabled={answered}
                      control={<Radio color={isCorrectOption ? 'success' : isIncorrectSelection ? 'error' : 'primary'} />}
                      label={option.label}
                      sx={{ m: 0, px: 1, py: 0.5, width: '100%', minHeight: 52, '& .MuiFormControlLabel-label': { lineHeight: 1.4 } }}
                    />
                  </Paper>
                )
              })}
            </RadioGroup>
            {answered ? (
              <Alert severity={correct ? 'success' : 'error'} sx={{ mt: 2 }}>
                <strong>{correct ? `Правильно: ${question.sign.nameUk}.` : `Неправильно. Правильна відповідь: ${question.sign.nameUk}.`}</strong>
                {' '}{question.sign.description}
              </Alert>
            ) : (
              <Button
                variant="contained"
                disabled={selectedClassId === null}
                onClick={onConfirm}
                sx={{ mt: 1, minHeight: 46 }}
              >
                Перевірити відповідь
              </Button>
            )}
            {answered && (
              <Button variant="contained" onClick={onContinue} sx={{ mt: 2, minHeight: 46 }}>
                {questionIndex === total - 1 ? 'Показати результат' : 'Наступне запитання'}
              </Button>
            )}
          </Box>
        </Box>
      </CardContent>
    </Card>
  )
}

function Statistics({
  attempts,
  statistics,
}: {
  attempts: LearningAttempt[]
  statistics: ReturnType<typeof summarizeAttempts>
}) {
  return (
    <Card variant="outlined">
      <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 2 }}>
          <ProductIcon name="history" color="var(--mui-palette-secondary-main)" />
          <Box>
            <Typography variant="h6">Попередні тренування</Typography>
            <Typography variant="caption" color="text.secondary">Локальні дані цього пристрою</Typography>
          </Box>
        </Stack>
        {attempts.length === 0 ? (
          <EmptyState icon="training" title="Ще немає завершених спроб" description="Після першого тесту тут з’явиться ваша особиста статистика." />
        ) : (
          <>
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))', gap: 1.5, mb: 3 }}>
              <MetricCard label="Пройдено тестів" value={String(statistics.count)} helper="Збережено локально" icon="training" />
              <MetricCard label="Найкращий результат" value={`${statistics.best}%`} helper="За завершеними спробами" icon="target" accent="primary" />
              <MetricCard label="Середній результат" value={`${statistics.average}%`} helper="За завершеними спробами" icon="chart" />
            </Box>
            <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>Останні спроби</Typography>
            {attempts.slice(0, 5).map((attempt) => (
              <Stack key={attempt.id} direction="row" sx={{ py: 1, borderTop: '1px solid', borderColor: 'divider', justifyContent: 'space-between' }}>
                <Typography color="text.secondary">{new Date(attempt.completedAt).toLocaleString('uk-UA')}</Typography>
                <Typography sx={{ fontWeight: 700 }}>{attempt.correctCount}/{attempt.questionCount} · {attempt.percentage}%</Typography>
              </Stack>
            ))}
          </>
        )}
      </CardContent>
    </Card>
  )
}

function ResultsView({
  questions,
  answers,
  onRetry,
  attempts,
  statistics,
  persistenceError,
}: {
  questions: QuizQuestion[]
  answers: number[]
  onRetry: () => void
  attempts: LearningAttempt[]
  statistics: ReturnType<typeof summarizeAttempts>
  persistenceError: string | null
}) {
  const grade = gradeQuiz(questions, answers)
  return (
    <Stack spacing={3}>
      <Card variant="outlined" sx={{ background: 'var(--ds-card-gradient)' }}>
        <CardContent sx={{ textAlign: 'center', p: { xs: 3, md: 5 } }}>
          <Typography variant="overline" color="secondary.main" sx={{ fontWeight: 800 }}>РЕЗУЛЬТАТ ТЕСТУ</Typography>
          <Typography variant="h2" color="secondary.main" sx={{ my: 1, fontSize: { xs: '3rem', md: '4rem' } }}>{grade.percentage}%</Typography>
          <Typography variant="h5" sx={{ mb: 1 }}>{grade.correctCount} із {questions.length} правильних відповідей</Typography>
          <Typography color="text.secondary">Помилок: {grade.wrongCount}</Typography>
        </CardContent>
      </Card>
      {persistenceError && <Alert severity="warning">{persistenceError} Результат цього тесту все одно доступний до завершення поточної сесії.</Alert>}
      <Card variant="outlined">
        <CardContent sx={{ p: { xs: 2, md: 4 } }}>
          <Typography variant="h5" sx={{ mb: 2 }}>Розбір відповідей і помилок</Typography>
          {grade.wrongCount === 0 && (
            <Alert severity="success" sx={{ mb: 2 }}>Помилок немає — усі відповіді правильні.</Alert>
          )}
          <Stack spacing={1.5}>
            {questions.map((question, index) => {
              const selectedId = answers[index]
              const selectedSign = signCatalog.find(({ classId }) => classId === selectedId)
              const correct = question.sign.classId === selectedId
              return (
                <Paper key={question.sign.classId} variant="outlined" sx={{ p: 2 }}>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { sm: 'center' } }}>
                    {question.sign.imagePath && (
                      <Box sx={{ width: { xs: '100%', sm: 132 }, flexShrink: 0 }}>
                        <SignImage sign={question.sign} height={120} />
                      </Box>
                    )}
                    <Box>
                      <Typography sx={{ fontWeight: 700, mb: 0.5 }}>
                        {index + 1}. {question.sign.nameUk}
                      </Typography>
                      <Typography color={correct ? 'success.main' : 'error.main'}>
                        {correct ? 'Правильно' : 'Помилка'} · Ваша відповідь: {selectedSign?.nameUk ?? 'Немає відповіді'}
                      </Typography>
                      {!correct && (
                        <Typography color="text.secondary">
                          Правильна відповідь: {question.sign.nameUk}. {question.sign.description}
                        </Typography>
                      )}
                    </Box>
                  </Stack>
                </Paper>
              )
            })}
          </Stack>
        </CardContent>
      </Card>
      <Statistics attempts={attempts} statistics={statistics} />
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <Button variant="contained" onClick={onRetry}>Пройти ще раз</Button>
        <Button component={Link} to={CATALOG_ROUTE} variant="outlined">Повернутися до каталогу</Button>
      </Stack>
    </Stack>
  )
}
