import assert from 'node:assert/strict'
import test from 'node:test'
import {
  createQuizQuestions,
  gradeQuiz,
  LEARNING_STORAGE_KEY,
  loadAttempts,
  MAX_STORED_ATTEMPTS,
  saveAttempt,
  summarizeAttempts,
  type LearningAttempt,
} from './learning.ts'
import { signCatalog } from './signCatalog.ts'

class MemoryStorage {
  private readonly values = new Map<string, string>()

  getItem(key: string) {
    return this.values.get(key) ?? null
  }

  setItem(key: string, value: string) {
    this.values.set(key, value)
  }
}

test('generates unique image-matched questions with four options and one correct answer', () => {
  const questions = createQuizQuestions(20, () => 0.37)
  assert.equal(questions.length, 20)
  assert.equal(new Set(questions.map(({ sign }) => sign.classId)).size, 20)
  for (const question of questions) {
    assert.equal(question.options.length, 4)
    assert.equal(new Set(question.options.map(({ classId }) => classId)).size, 4)
    assert.equal(question.options.filter(({ isCorrect }) => isCorrect).length, 1)
    assert.equal(question.options.find(({ isCorrect }) => isCorrect)?.classId, question.sign.classId)
    assert.equal(question.sign.imagePath, `/signs/${String(question.sign.classId).padStart(2, '0')}.png`)
  }
})

test('can include a requested catalog class without repeating it', () => {
  const questions = createQuizQuestions(5, () => 0.5, 14)
  assert.equal(questions[0].sign.classId, 14)
  assert.equal(questions[0].options.filter(({ isCorrect }) => isCorrect).length, 1)
  assert.throws(() => createQuizQuestions(44), /від 1 до 43/)
  assert.throws(() => createQuizQuestions(5, Math.random, 100), /відсутній у каталозі/)
})

test('preserves the text-question fallback when a class image is unavailable', () => {
  const signsWithoutOneImage = signCatalog.map((sign) => (
    sign.classId === 14 ? { ...sign, imagePath: null } : sign
  ))
  const questions = createQuizQuestions(5, () => 0.5, 14, signsWithoutOneImage)
  assert.equal(questions[0].sign.nameEn, 'Stop')
  assert.equal(questions[0].sign.imagePath, null)
  assert.equal(questions[0].options.filter(({ isCorrect }) => isCorrect).length, 1)
})

test('grades actual selected answers and rejects incomplete attempts', () => {
  const questions = createQuizQuestions(5, () => 0.23)
  const answers = questions.map(({ sign }) => sign.classId)
  answers[1] = (answers[1] + 1) % signCatalog.length
  const grade = gradeQuiz(questions, answers)
  assert.deepEqual(grade, { correctCount: 4, wrongCount: 1, percentage: 80 })
  assert.throws(() => gradeQuiz(questions, answers.slice(0, 4)), /кожне питання/)
})

test('stores, reloads, summarizes and caps recent attempts in local storage', () => {
  const storage = new MemoryStorage()
  const first: LearningAttempt = {
    id: 'attempt-1',
    completedAt: '2026-01-01T00:00:00.000Z',
    questionCount: 1,
    correctCount: 1,
    wrongCount: 0,
    percentage: 100,
    answers: [{ classId: 14, selectedClassId: 14 }],
  }
  const second = { ...first, id: 'attempt-2', percentage: 50, correctCount: 0, wrongCount: 1 }
  saveAttempt(storage, first)
  const saved = saveAttempt(storage, second)
  assert.equal(storage.getItem(LEARNING_STORAGE_KEY) !== null, true)
  assert.deepEqual(loadAttempts(storage), [second, first])
  assert.deepEqual(summarizeAttempts(saved), { count: 2, best: 100, average: 75 })

  for (let index = 0; index < MAX_STORED_ATTEMPTS + 2; index += 1) {
    saveAttempt(storage, { ...first, id: `attempt-${index}` })
  }
  assert.equal(loadAttempts(storage).length, MAX_STORED_ATTEMPTS)
  assert.throws(() => saveAttempt(storage, { ...first, questionCount: 2 }), /некоректний формат/)
})

test('reports malformed local storage data instead of silently resetting it', () => {
  const storage = new MemoryStorage()
  storage.setItem(LEARNING_STORAGE_KEY, '{bad json')
  assert.throws(() => loadAttempts(storage), /пошкоджений/)
})
