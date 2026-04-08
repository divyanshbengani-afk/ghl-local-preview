import config from '@/config'
import { EventType } from '@/types'
import { requests } from '.'

const EXTERNAL_TRACKING_URL = config?.EXTERNAL_TRACKING_URL

/**
 * Interface for count request parameters
 */
interface GetCountParams {
  locationId: string
  fromDate: string
  toDate: string
  eventType: EventType
  entityId?: string
  type: string
  unique?: boolean
  formIdentifier?: string
  pagePath?: string
  domain?: string
}

/**
 * Interface for graph request parameters (same structure as count params)
 */
type GetGraphParams = GetCountParams

/**
 * Interface for list request parameters
 */
interface GetListParams {
  locationId: string
  fromDate: string
  toDate: string
  eventType: EventType
  skip: number
  limit: number
  formIdentifier?: string
  pagePath?: string
  domain?: string
}

/**
 * Interface for filter options request parameters
 */
interface GetFilterOptionsParams {
  locationId: string
  fromDate: string
  toDate: string
  domain?: string
}

/**
 * External Analytics Service
 * Provides API methods for external tracking analytics
 */
export const ExternalAnalyticsService = {
  /**
   * Get count for specific event type
   * @param params - Count request parameters
   * @returns Promise with count response
   */
  getCount: (params: GetCountParams) =>
    requests(EXTERNAL_TRACKING_URL).get('/analytics/count', {
      params: {
        locationId: params.locationId,
        fromDate: params.fromDate,
        toDate: params.toDate,
        eventType: params.eventType,
        entityId: params.entityId,
        unique: params.unique,
        formIdentifier: params.formIdentifier,
        pagePath: params.pagePath,
        domain: params.domain,
      },
    }),

  /**
   * Get graph data for time series visualization
   * @param params - Graph request parameters
   * @returns Promise with graph data response
   */
  getGraphData: (params: GetGraphParams) =>
    requests(EXTERNAL_TRACKING_URL).get('/analytics/graph/data', {
      params: {
        locationId: params.locationId,
        fromDate: params.fromDate,
        toDate: params.toDate,
        eventType: params.eventType,
        entityId: params.entityId,
        unique: params.unique,
        formIdentifier: params.formIdentifier,
        pagePath: params.pagePath,
        domain: params.domain,
      },
    }),

  /**
   * Get entity count split (pages/forms breakdown)
   * @param params - Count request parameters
   * @returns Promise with entity count split response
   */
  getEntityCount: (params: GetCountParams) =>
    requests(EXTERNAL_TRACKING_URL).get('/analytics/count/split', {
      params: {
        locationId: params.locationId,
        fromDate: params.fromDate,
        toDate: params.toDate,
        eventType: params.eventType,
        formIdentifier: params.formIdentifier,
        pagePath: params.pagePath,
        domain: params.domain,
      },
    }),

  /**
   * Get top user data (browsers, IPs, locations)
   * @param params - Count request parameters
   * @returns Promise with top user data response
   */
  getTopUserData: (params: GetCountParams) =>
    requests(EXTERNAL_TRACKING_URL).get('/analytics/top/user-data', {
      params: {
        locationId: params.locationId,
        fromDate: params.fromDate,
        toDate: params.toDate,
        eventType: params.eventType,
        formIdentifier: params.formIdentifier,
        pagePath: params.pagePath,
        domain: params.domain,
      },
    }),

  /**
   * Get stats list with pagination (forms/pages)
   * @param params - List request parameters
   * @returns Promise with paginated list response
   */
  getStatsList: (params: GetListParams) =>
    requests(EXTERNAL_TRACKING_URL).get('/analytics/stats/list', {
      params: {
        locationId: params.locationId,
        fromDate: params.fromDate,
        toDate: params.toDate,
        eventType: params.eventType,
        skip: params.skip,
        limit: params.limit,
        formIdentifier: params.formIdentifier,
        pagePath: params.pagePath,
        domain: params.domain,
      },
    }),

  /**
   * Get available filter options (forms, pages, domains)
   * @param params - Filter options request parameters
   * @returns Promise with filter options response
   */
  getFilterOptions: (params: GetFilterOptionsParams) =>
    requests(EXTERNAL_TRACKING_URL).get('/analytics/filters', {
      params: {
        locationId: params.locationId,
        fromDate: params.fromDate,
        toDate: params.toDate,
        domain: params.domain,
      },
    }),

  /**
   * Get average time analytics
   * @param params - Count request parameters
   * @returns Promise with average time analytics response
   */
  getAverageTime: (params: GetCountParams) =>
    requests(EXTERNAL_TRACKING_URL).get('/analytics/average-time', {
      params: {
        locationId: params.locationId,
        fromDate: params.fromDate,
        toDate: params.toDate,
        formIdentifier: params.formIdentifier,
        pagePath: params.pagePath,
        domain: params.domain,
      },
    }),
}
