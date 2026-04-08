import { AnalyticsType, EventType, FilterField } from '@/types'

import config from '@/config'
import { EntityCountParams } from '@/interfaces/StatsAdapterInterface'
import { requests } from '.'

const STATS_SERVICE_URL = config?.STATS_SERVICE_URL

interface GetFunnelStatsCountParams extends GetOptinConversionRateParams {
  eventType: EventType
  unique?: string
}

interface GetOptinConversionRateParams {
  locationId: string
  funnelId: string
  fromDate: string
  toDate: string
  type: AnalyticsType
  advancedFilters?: string
}

export interface GetStatsGraphParams extends GetOptinConversionRateParams {
  eventType: EventType
  unique: boolean
}

export interface GetWebinarSessionStatsParams extends GetFunnelStatsCountParams {
  sessionBreakdown?: boolean
}

export interface GetFieldFilterValuesParams {
  locationId: string
  fromDate: string
  toDate: string
  funnelId: string
  type: AnalyticsType
  field: FilterField
  limit?: number
  offset?: number
  search?: string
}

export type GetVideoStatsParams = {
  locationId: string
  fromDate: string
  toDate: string
  eventType: EventType
  funnelId: string
  type: AnalyticsType
  unique?: boolean
  includeGraphData?: boolean
  advancedFilters?: string
}

const statsCountApiMapper = {
  page_view: '/count',
  traffic_source: '/count',
  webinar: '/count/webinar',
  recurring_webinar: '/count/webinar',
  optin: '/count',
  sale: '/count',
  optin_conversion_rate: '/optin/conversion-rate',
  page_engagement: '/count',
}

const statsGraphApiMapper = {
  page_view: '/graph/data',
  traffic_source: '/graph/data',
  optin: '/graph/data',
  sale: '/graph/data',
  optin_conversion_rate: '/graph/data',
  webinar: '/graph/data/webinar',
  recurring_webinar: '/graph/data/webinar',
  page_engagement: '/graph/data',
}

export const StatsServices = {
  getCount: (params: GetFunnelStatsCountParams) =>
    requests(STATS_SERVICE_URL).get(statsCountApiMapper[params.eventType] || '/count', {
      params,
    }),
  getCountStatsGraph: (params: GetStatsGraphParams) =>
    requests(STATS_SERVICE_URL).get(statsGraphApiMapper[params.eventType] || '/graph/data', {
      params,
    }),
  getEntityCount: (params: EntityCountParams) => requests(STATS_SERVICE_URL).get('/count/split', { params }),
  getDeviceSplit: (params: EntityCountParams) => requests(STATS_SERVICE_URL).get('/device/split', { params }),
  getTopUserData: (params: GetFunnelStatsCountParams) => requests(STATS_SERVICE_URL).get('/top/user-data', { params }),
  getTopCategoryAndPost: (params: EntityCountParams) => requests(STATS_SERVICE_URL).get('/top/blog-post-by-category', { params }),
  getBlogLinkAnalytics: (params: EntityCountParams) => requests(STATS_SERVICE_URL).get('/blog/link-analytics', { params }),
  getVideoStats: (params: GetVideoStatsParams) => requests(STATS_SERVICE_URL).get('/video/stats', { params }),
  getWebinarSessionStats: (params: GetWebinarSessionStatsParams) => requests(STATS_SERVICE_URL).get('/webinar-sessions', { params }),
  getFieldFilterValues: (params: GetFieldFilterValuesParams) =>
    requests(STATS_SERVICE_URL).get(`/filter-values`, {
      params,
    }),
}
