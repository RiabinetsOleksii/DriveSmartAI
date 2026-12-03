import assert from 'node:assert/strict'
import test from 'node:test'
import { matchPath } from 'react-router-dom'
import { CATALOG_ROUTE, PUBLIC_FEATURE_ROUTES, SIGN_DETAIL_ROUTE, TRAINING_ROUTE } from './featureRoutes.ts'

test('exposes public catalog, sign detail and training routes', () => {
  assert.deepEqual(PUBLIC_FEATURE_ROUTES, ['/catalog', '/catalog/:classId', '/tests'])
  assert.ok(matchPath(CATALOG_ROUTE, '/catalog'))
  assert.ok(matchPath(SIGN_DETAIL_ROUTE, '/catalog/14'))
  assert.ok(matchPath(TRAINING_ROUTE, '/tests'))
  assert.equal(matchPath(TRAINING_ROUTE, '/profile'), null)
})
