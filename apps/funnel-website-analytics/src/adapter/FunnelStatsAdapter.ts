import {
  EntityCountParams,
  GetCountAdapterParams,
  GetCountStatsGraphAdapterParams,
  GetCountStatsListAdapterParams,
  GetFieldFilterValuesAdapterParams,
  GetVideoStatsAdapterParams,
  StatsAdapterInterface,
} from '@/interfaces/StatsAdapterInterface'
import { useFilters } from '@/store'

import { cloneDeep } from 'lodash'
import { StatsServices as FunnelStatsService } from '../service/StatsServices'

export class FunnelStatsAdapter implements StatsAdapterInterface {
  private filterStore: ReturnType<typeof useFilters>

  constructor() {
    this.filterStore = useFilters()
  }

  /**
   * @description Appends advanced filters to API request params, deep-cloning to avoid store mutation.
   * For video stats, strips non-video fields and remaps deviceType -> device.
   * @param params - Original request parameters
   * @returns Params with advancedFilters appended if any active filter groups exist
   */
  private appendFilters<T extends Record<string, any>>(params: T): T & { advancedFilters?: string } {
    let advancedFilters = cloneDeep(this.filterStore.advancedFilters)

    if (params.eventType === 'video' && advancedFilters?.filters?.length) {
      // keep only the conditions with video filters
      const videoFilters = ['pageId', 'deviceType']
      advancedFilters.filters = advancedFilters.filters
        .map(filter => ({
          ...filter,
          filters:
            filter.filters
              ?.filter(condition => videoFilters.includes(condition.field))
              ?.map(condition => ({
                ...condition,
                field: condition.field === 'deviceType' ? 'device' : condition.field,
              })) ?? [],
        }))
        .filter(filter => filter.filters.length > 0)
    }

    if (advancedFilters?.filters?.length) {
      return {
        ...params,
        advancedFilters: JSON.stringify(advancedFilters),
      }
    }

    return params
  }
  async getCount(params: GetCountAdapterParams) {
    const { locationId, fromDate, toDate, eventType, entityId, type } = params

    const response = await FunnelStatsService.getCount(
      this.appendFilters({
        locationId,
        fromDate,
        toDate,
        eventType,
        funnelId: entityId,
        type,
      })
    )

    return {
      count:
        params.eventType === 'sale'
          ? response?.data?.saleValue || 0
          : params.eventType === 'page_engagement'
            ? response?.data
            : response?.data?.totalCount || 0,
    }
  }

  async getCountStatsGraph(params: GetCountStatsGraphAdapterParams) {
    const adaptedParams = { ...params, funnelId: params.entityId }
    delete adaptedParams.entityId
    const response = await FunnelStatsService.getCountStatsGraph(this.appendFilters(adaptedParams))
    return response.data
  }

  async getCountStatsList(_: GetCountStatsListAdapterParams) {
    return {
      columnsHeading: [],
      count: 0,
      list: [],
    }
  }
  async getEachEntityCount(params: EntityCountParams) {
    try {
      const adaptedParams = { ...params, funnelId: params.entityId }
      delete adaptedParams.entityId
      const response = await FunnelStatsService.getEntityCount(this.appendFilters(adaptedParams))
      return response.data
    } catch (error) {
      console.error('Error in FunnelStatsAdapter.getEachEntityCount:', error)
      return {
        countSplit: { entity: '', data: [] },
      }
    }
  }

  async getDeviceSplit(params: EntityCountParams) {
    try {
      const adaptedParams = { ...params, funnelId: params.entityId }
      delete adaptedParams.entityId
      const response = await FunnelStatsService.getDeviceSplit(this.appendFilters(adaptedParams))
      return response.data
    } catch (error) {
      console.error('Error in FunnelStatsAdapter.getDeviceSplit:', error)
      return {
        deviceSplit: [],
      }
    }
  }

  async getTopUserData(params: GetCountAdapterParams) {
    const { locationId, fromDate, toDate, eventType, entityId, type } = params

    const response = await FunnelStatsService.getTopUserData(
      this.appendFilters({
        locationId,
        fromDate,
        toDate,
        eventType,
        funnelId: entityId,
        type,
      })
    )

    return response.data
  }

  async getVideoStats(params: GetVideoStatsAdapterParams) {
    const { locationId, fromDate, toDate, eventType, entityId, type, includeGraphData } = params
    const response = await FunnelStatsService.getVideoStats(
      this.appendFilters({
        locationId,
        fromDate,
        toDate,
        eventType,
        funnelId: entityId,
        type,
        includeGraphData,
      })
    )
    return {
      count: response?.data?.data,
    }
  }

  async getWebinarSessionStats(params: GetCountAdapterParams) {
    const { locationId, fromDate, toDate, eventType, entityId, type, sessionBreakdown } = params
    const response = await FunnelStatsService.getWebinarSessionStats(
      this.appendFilters({
        locationId,
        fromDate,
        toDate,
        eventType,
        funnelId: entityId,
        type,
        sessionBreakdown,
      })
    )
    return response.data
  }

  async getFieldFilterValues(params: GetFieldFilterValuesAdapterParams) {
    const { locationId, fromDate, toDate, entityId, type, field, limit, offset, search } = params
    // Note: We don't append filters to getFieldFilterValues as it's used to fetch filter options
    const response = await FunnelStatsService.getFieldFilterValues({
      locationId,
      fromDate,
      toDate,
      funnelId: entityId,
      type,
      field,
      limit,
      search,
      offset,
    })
    return response.data
  }
}
