import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'
import { signCatalog } from './signCatalog.ts'

test('validates the optional local GTSRB image exports', () => {
  const signsDirectory = join(process.cwd(), 'public', 'signs')
  assert.ok(existsSync(signsDirectory), 'Local sign exports are not present.')

  const imageFiles = readdirSync(signsDirectory).filter((file) => file.endsWith('.png'))
  assert.equal(imageFiles.length, 43)

  const manifest = JSON.parse(readFileSync(join(signsDirectory, 'source-manifest.json'), 'utf8')) as {
    imageRedistributionRights: string
    sourceRecordLicense: string
    split: string
    images: Array<{ classId: number; sourceFile: string; outputFile: string }>
  }
  assert.equal(manifest.imageRedistributionRights, 'unverified')
  assert.match(manifest.sourceRecordLicense, /CC BY 4\.0/)
  assert.match(manifest.split, /Training only/)
  assert.equal(manifest.images.length, signCatalog.length)

  signCatalog.forEach((sign, index) => {
    const outputFile = `${String(sign.classId).padStart(2, '0')}.png`
    const manifestEntry = manifest.images[index]
    assert.equal(manifestEntry.classId, sign.classId)
    assert.equal(manifestEntry.outputFile, outputFile)
    assert.match(manifestEntry.sourceFile, new RegExp(`Training/${String(sign.classId).padStart(5, '0')}/`))
    assert.doesNotMatch(manifestEntry.sourceFile, /Final_Test/i)

    const imageBytes = readFileSync(join(signsDirectory, outputFile))
    assert.equal(imageBytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
    assert.ok(imageBytes.readUInt32BE(16) <= 256)
    assert.ok(imageBytes.readUInt32BE(20) <= 256)
  })
})
