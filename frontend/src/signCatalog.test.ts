import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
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

test('maps each class to its exported training image and records its source', () => {
  const signsDirectory = join(process.cwd(), 'public', 'signs')
  const imageFiles = readdirSync(signsDirectory).filter((file) => file.endsWith('.png'))
  assert.equal(imageFiles.length, 43)

  const manifest = JSON.parse(readFileSync(join(signsDirectory, 'source-manifest.json'), 'utf8')) as {
    license: string
    split: string
    images: Array<{ classId: number; sourceFile: string; outputFile: string }>
  }
  assert.match(manifest.license, /CC BY 4\.0/)
  assert.match(manifest.split, /Training only/)
  assert.equal(manifest.images.length, signCatalog.length)

  signCatalog.forEach((sign, index) => {
    const expectedPath = `/signs/${String(sign.classId).padStart(2, '0')}.png`
    assert.equal(sign.imagePath, expectedPath)
    assert.ok(existsSync(join(signsDirectory, expectedPath.slice('/signs/'.length))))

    const manifestEntry = manifest.images[index]
    assert.equal(manifestEntry.classId, sign.classId)
    assert.equal(manifestEntry.outputFile, `${String(sign.classId).padStart(2, '0')}.png`)
    assert.match(manifestEntry.sourceFile, new RegExp(`Training/${String(sign.classId).padStart(5, '0')}/`))
    assert.doesNotMatch(manifestEntry.sourceFile, /Final_Test/i)

    const imageBytes = readFileSync(join(signsDirectory, manifestEntry.outputFile))
    assert.equal(imageBytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
    assert.ok(imageBytes.readUInt32BE(16) <= 256)
    assert.ok(imageBytes.readUInt32BE(20) <= 256)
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
