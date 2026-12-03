import { signCatalog, type SignMetadata } from './signCatalog.ts'

export interface QuizOption {
  classId: number
  label: string
  isCorrect: boolean
}

export interface QuizQuestion {
  sign: SignMetadata
  options: QuizOption[]
}

export interface AnswerRecord {
  classId: number
  selectedClassId: number
}

export interface QuizGrade {
  correctCount: number
  wrongCount: number
  percentage: number
}

export interface LearningAttempt extends QuizGrade {
  id: string
  completedAt: string
  questionCount: number
  answers: AnswerRecord[]
}

export const LEARNING_STORAGE_KEY = 'drivesmart-learning-attempts-v1'
export const MAX_STORED_ATTEMPTS = 20

function shuffled<T>(items: readonly T[], random: () => number): T[] {
  const result = [...items]
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1))
    ;[result[index], result[swapIndex]] = [result[swapIndex], result[index]]
  }
  return result
}

export function createQuizQuestions(
  count: number,
  random: () => number = Math.random,
  focusedClassId?: number,
  signs: readonly SignMetadata[] = signCatalog,
): QuizQuestion[] {
  if (!Number.isInteger(count) || count < 1 || count > signs.length) {
    throw new RangeError(`Кількість питань має бути від 1 до ${signs.length}.`)
  }

  const focusedSign = focusedClassId === undefined
    ? undefined
    : signs.find(({ classId }) => classId === focusedClassId)
  if (focusedClassId !== undefined && !focusedSign) {
    throw new RangeError(`Клас знака ${focusedClassId} відсутній у каталозі.`)
  }

  const remainingSigns = signs.filter(({ classId }) => classId !== focusedClassId)
  const selectedSigns = shuffled(
    focusedSign ? remainingSigns : signs,
    random,
  ).slice(0, count - (focusedSign ? 1 : 0))
  const quizSigns = focusedSign ? [focusedSign, ...selectedSigns] : selectedSigns
  const questions = quizSigns.map((sign) => {
    const distractors = shuffled(
      signs.filter(({ classId }) => classId !== sign.classId),
      random,
    ).slice(0, 3)
    const options = shuffled([sign, ...distractors], random).map((option) => ({
      classId: option.classId,
      label: option.nameUk,
      isCorrect: option.classId === sign.classId,
    }))
    return { sign, options }
  })

  return questions
}

export function gradeQuiz(questions: readonly QuizQuestion[], selectedClassIds: readonly number[]): QuizGrade {
  if (questions.length === 0 || questions.length !== selectedClassIds.length) {
    throw new Error('Для підрахунку потрібна відповідь на кожне питання тесту.')
  }

  const correctCount = questions.reduce(
    (total, question, index) => total + Number(question.sign.classId === selectedClassIds[index]),
    0,
  )
  const wrongCount = questions.length - correctCount
  return {
    correctCount,
    wrongCount,
    percentage: Math.round((correctCount / questions.length) * 100),
  }
}

function isLearningAttempt(value: unknown): value is LearningAttempt {
  if (typeof value !== 'object' || value === null) return false
  const attempt = value as Partial<LearningAttempt>
  return typeof attempt.id === 'string'
    && typeof attempt.completedAt === 'string'
    && Number.isInteger(attempt.questionCount)
    && Number.isInteger(attempt.correctCount)
    && Number.isInteger(attempt.wrongCount)
    && Number.isInteger(attempt.percentage)
    && Array.isArray(attempt.answers)
    && attempt.answers.length === attempt.questionCount
    && attempt.answers.every((answer) => typeof answer === 'object'
      && answer !== null
      && Number.isInteger((answer as AnswerRecord).classId)
      && Number.isInteger((answer as AnswerRecord).selectedClassId))
}

export function loadAttempts(storage: Pick<Storage, 'getItem'>): LearningAttempt[] {
  const saved = storage.getItem(LEARNING_STORAGE_KEY)
  if (saved === null) return []

  let parsed: unknown
  try {
    parsed = JSON.parse(saved)
  } catch {
    throw new Error('Не вдалося прочитати локальну історію тренувань: формат даних пошкоджений.')
  }
  if (!Array.isArray(parsed) || !parsed.every(isLearningAttempt)) {
    throw new Error('Не вдалося прочитати локальну історію тренувань: структура даних некоректна.')
  }
  return parsed
}

export function saveAttempt(
  storage: Pick<Storage, 'getItem' | 'setItem'>,
  attempt: LearningAttempt,
): LearningAttempt[] {
  if (!isLearningAttempt(attempt)) throw new Error('Спроба тесту має некоректний формат.')
  const attempts = [attempt, ...loadAttempts(storage)].slice(0, MAX_STORED_ATTEMPTS)
  storage.setItem(LEARNING_STORAGE_KEY, JSON.stringify(attempts))
  return attempts
}

export function summarizeAttempts(attempts: readonly LearningAttempt[]) {
  if (attempts.length === 0) return { count: 0, best: null, average: null }
  return {
    count: attempts.length,
    best: Math.max(...attempts.map(({ percentage }) => percentage)),
    average: Math.round(attempts.reduce((sum, { percentage }) => sum + percentage, 0) / attempts.length),
  }
}
