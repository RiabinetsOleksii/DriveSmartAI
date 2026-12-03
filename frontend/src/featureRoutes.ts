export const CATALOG_ROUTE = '/catalog'
export const SIGN_DETAIL_ROUTE = '/catalog/:classId'
export const TRAINING_ROUTE = '/tests'

export const PUBLIC_FEATURE_ROUTES = [
  CATALOG_ROUTE,
  SIGN_DETAIL_ROUTE,
  TRAINING_ROUTE,
] as const
