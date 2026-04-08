import config from '@/config'
import { requests } from '.'
const DOMAIN_SERVICE_URL = `${config?.FUNNEL_SERVICE_URL}/domain`

interface InvalidateCacheParams {
  locationId: string
  domains: Array<string>
  event: string
}

export const cacheUpdateEvents = {
  FORM_UPDATE: 'form_update',
  SURVEY_UPDATE: 'survey_update',
  CALENDAR_UPDATE: 'calendar_update',
  CUSTOM_VALUE_UPDATE: 'custom_value_update',
  CUSTOM_FIELD_UPDATE: 'custom_field_update',
  DOMAIN_UPDATE: 'domain_update',
  PAGE_PATH_UPDATE: 'page_path_update',
  STEP_PATH_UPDATE: 'step_path_update',
  FUNNEL_SETTINGS: 'funnel_settings',
  STRIPE_SETTINGS: 'stripe_settings',
  FUNNEL_PAGE_REORDERED: 'funnel_page_reordered',
  REDIRECT_UPDATE: 'redirect_update',
  FUNNEL_IMPORTED: 'funnel_import',
}

export const DomainServices = {
  invalidateCache: (params: InvalidateCacheParams) =>
    requests(DOMAIN_SERVICE_URL).post(`/invalidate-cache`, params),
}
