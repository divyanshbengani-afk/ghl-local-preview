import { FunnelSourceType, getFunnelSourceType } from './const'

/**
 * Builds a source query object from the current route path
 * @param currentPath - The current route path
 * @returns Query object with source type or undefined
 */
export const getSourceQueryFromPath = (
  currentPath: string
): { source: FunnelSourceType } | undefined => {
  const sourceType = getFunnelSourceType(currentPath)
  return sourceType ? { source: sourceType } : undefined
}

/**
 * Validates if a URL path is reserved and should be blocked
 * @param value - The URL path to validate
 * @param t - Translation function from useI18n()
 * @returns Promise that resolves if valid, rejects with error message if invalid
 */
export const validateReservedPath = async (
  value: string,
  t: (key: string) => string
): Promise<string> => {
  if (!value?.trim()) {
    return Promise.reject(new Error(t('common.urlRequired')))
  }

  // Ensure the value starts with a slash for consistent validation
  const normalizedValue = value.startsWith('/') ? value : `/${value}`

  // Check for spaces in URL
  if (normalizedValue.indexOf(' ') > -1) {
    return Promise.reject(new Error(t('common.invalidUrlFormat')))
  }

  // Check for maximum nested paths (no more than 5 levels)
  const pathSegments = normalizedValue
    .split('/')
    .filter(segment => segment.length > 0)
  if (pathSegments.length > 5) {
    return Promise.reject(new Error(t('common.urlTooManyNestedPaths')))
  }

  // Check for reserved paths
  const reservedPaths = [
    '/store/account',
    '/b/',
    '/c/',
    '/product/',
    '/collections/',
    '/post/',
    '/category/',
    '/author/',
    '/tag/',
  ]

  // Check if the URL matches any reserved path pattern
  const isReservedPath = reservedPaths.some(reservedPath => {
    // Special handling for /store/account - block if it appears anywhere in the URL
    if (reservedPath === '/store/account') {
      return normalizedValue.includes('/store/account')
    }

    // For paths ending with '/', check if they appear anywhere in the URL
    if (reservedPath.endsWith('/')) {
      // Check if the reserved path appears at the start or anywhere in the middle
      return normalizedValue.includes(reservedPath)
    } else {
      return (
        normalizedValue === reservedPath ||
        normalizedValue.startsWith(reservedPath + '/')
      )
    }
  })

  if (isReservedPath) {
    return Promise.reject(new Error(t('common.reservedPathError')))
  }

  // Basic URL format validation for relative paths
  const urlPattern = /^\/[a-zA-Z0-9\-_/]*$/
  if (!urlPattern.test(normalizedValue)) {
    return Promise.reject(new Error(t('common.invalidUrlFormat')))
  }

  return Promise.resolve(value)
}
