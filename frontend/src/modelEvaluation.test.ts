import assert from 'node:assert/strict'
import test from 'node:test'
import { modelEvaluation } from './modelEvaluation.ts'

test('model comparison contains verified GTSRB test metrics for both models', () => {
  assert.equal(modelEvaluation.dataset, 'GTSRB official test split')
  assert.equal(modelEvaluation.sampleCount, 12630)
  assert.equal(modelEvaluation.models.length, 2)

  for (const model of modelEvaluation.models) {
    assert.ok(model.accuracy >= 0 && model.accuracy <= 1)
    assert.ok(model.macroF1 >= 0 && model.macroF1 <= 1)
    assert.ok(model.parameters > 0)
  }

  assert.equal(modelEvaluation.models[0].accuracy, 0.9774346793349169)
  assert.equal(modelEvaluation.models[1].accuracy, 0.8442596991290579)
  assert.notEqual(modelEvaluation.models[0].imageSize, modelEvaluation.models[1].imageSize)
})
