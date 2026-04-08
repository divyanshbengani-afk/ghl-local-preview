export const ANALYTICS_TYPE = {
  FUNNEL: 'funnel' as const,
  WEBSITE: 'website' as const,
  QR_CODE: 'qr_code' as const,
  FORM: 'form' as const,
  SURVEY: 'survey' as const,
  WEBINAR: 'webinar' as const,
  BLOG: 'blog' as const,
  EXTERNAL_ANALYTICS: 'external_analytics' as const,
}

/** Default date range in days for external analytics filter options */
export const DEFAULT_DATE_RANGE_DAYS = 90
