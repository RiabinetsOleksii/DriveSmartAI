import assert from 'node:assert/strict'
import test from 'node:test'
import { matchPath } from 'react-router-dom'
import {
  AI_LAB_ROUTE,
  CATALOG_ROUTE,
  DASHBOARD_ROUTE,
  PUBLIC_FEATURE_ROUTES,
  SIGN_DETAIL_ROUTE,
  TRAINING_ROUTE,
} from './featureRoutes.ts'

test('exposes public catalog, sign detail, training and AI Lab routes', () => {
  assert.deepEqual(PUBLIC_FEATURE_ROUTES, ['/catalog', '/catalog/:classId', '/tests', '/ai-lab'])
  assert.ok(matchPath(CATALOG_ROUTE, '/catalog'))
  assert.ok(matchPath(SIGN_DETAIL_ROUTE, '/catalog/14'))
  assert.ok(matchPath(TRAINING_ROUTE, '/tests'))
  assert.ok(matchPath(AI_LAB_ROUTE, '/ai-lab'))
  assert.ok(matchPath(DASHBOARD_ROUTE, '/dashboard'))
  assert.equal(matchPath(TRAINING_ROUTE, '/profile'), null)
})
