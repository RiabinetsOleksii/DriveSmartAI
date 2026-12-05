import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'
import { filterSigns, signCatalog, validateSignCatalog } from './signCatalog.ts'

test('contains exactly 43 unique class IDs from 0 through 42', () => {
  validateSignCatalog()
  assert.deepEqual(signCatalog.map(({ classId }) => classId).sort((a, b) => a - b), Array.from({ length: 43 }, (_, id) => id))
  assert.throws(() => validateSignCatalog(signCatalog.slice(1)), /43 класи/)
  assert.throws(() => validateSignCatalog([...signCatalog.slice(0, 42), signCatalog[0]]), /унікальними/)
})

test('matches all English labels and IDs in both established mappings', () => {
  const mappings = [
    join(process.cwd(), '..', 'backend', 'src', 'main', 'resources', 'class_mapping.json'),
    join(process.cwd(), '..', 'ml-training', 'src', 'drivesmart_ml', 'contracts', 'class_mapping.json'),
  ]
  for (const mappingPath of mappings) {
    const mapping = JSON.parse(readFileSync(mappingPath, 'utf8')) as Record<string, string>
    assert.deepEqual(
      signCatalog.map(({ classId, nameEn }) => [String(classId), nameEn]),
      Object.entries(mapping),
    )
  }
})

test('maps each class to its canonical optional local image URL', () => {
  signCatalog.forEach((sign) => {
    const expectedPath = `/signs/${String(sign.classId).padStart(2, '0')}.png`
    assert.equal(sign.imagePath, expectedPath)
  })
})

test('searches Ukrainian and English names and filters by category', () => {
  assert.deepEqual(filterSigns(signCatalog, { query: 'поворот' }).map(({ classId }) => classId), [19, 20, 21])
  assert.equal(filterSigns(signCatalog, { query: 'traffic signals' })[0].classId, 26)
  assert.ok(filterSigns(signCatalog, { category: 'Знаки пріоритету' }).every(({ category }) => category === 'Знаки пріоритету'))
  assert.equal(filterSigns(signCatalog, { query: 'немає такого знака' }).length, 0)
})

test('sorts by class ID or localized Ukrainian name', () => {
  assert.equal(filterSigns(signCatalog, { sort: 'id' })[0].classId, 0)
  const byName = filterSigns(signCatalog, { sort: 'name' })
  assert.deepEqual(byName, [...byName].sort((a, b) => a.nameUk.localeCompare(b.nameUk, 'uk')))
})
