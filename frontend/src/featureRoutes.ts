export const CATALOG_ROUTE = '/catalog'
export const SIGN_DETAIL_ROUTE = '/catalog/:classId'
export const TRAINING_ROUTE = '/tests'
export const AI_LAB_ROUTE = '/ai-lab'
export const DASHBOARD_ROUTE = '/dashboard'

export const PUBLIC_FEATURE_ROUTES = [
  CATALOG_ROUTE,
  SIGN_DETAIL_ROUTE,
  TRAINING_ROUTE,
  AI_LAB_ROUTE,
] as const
