import {
  EntityCountParams,
  GetCountAdapterParams,
  GetCountStatsGraphAdapterParams,
  GetCountStatsListAdapterParams,
  StatsAdapterInterface,
} from '@/interfaces/StatsAdapterInterface'
import { ExternalAnalyticsService } from '@/service/ExternalAnalyticsService'
import { useFilters } from '@/store'
import { UITextSmMedium } from '@platform-ui/ghl-ui'
import dayjs from 'dayjs'
import { h } from 'vue'

/**
 * Get filter params from the store
 * @returns Object with formIdentifier and pagePath if set
 */
const getFilterParams = () => {
  const filterStore = useFilters()
  const { selectedForm, selectedPage, selectedDomain } =
    filterStore.externalAnalyticsFilters

  return {
    formIdentifier: selectedForm || undefined,
    pagePath: selectedPage || undefined,
    domain: selectedDomain || undefined,
  }
}

/**
 * Adapts common parameters for external analytics API calls
 * @param params - Source parameters from adapter interface
 * @returns Adapted parameters for service calls
 */
const adaptCommonParams = (
  params:
    | GetCountAdapterParams
    | GetCountStatsGraphAdapterParams
    | EntityCountParams
) => {
  const filterParams = getFilterParams()

  return {
    locationId: params.locationId,
    fromDate: params.fromDate,
    toDate: params.toDate,
    eventType: params.eventType,
    entityId: params.entityId,
    type: params.type,
    ...filterParams,
  }
}

const getPageEngagementAnalytics = async (
  params: GetCountAdapterParams
): Promise<{
  count: { averageTimeSpent: number; quickDropoffRate: number }
  graph: any
}> => {
  const filterParams = getFilterParams()

  const response = await ExternalAnalyticsService.getAverageTime({
    locationId: params.locationId,
    fromDate: params.fromDate,
    toDate: params.toDate,
    eventType: 'page_engagement',
    type: params.type,
    ...filterParams,
  })

  const data = response?.data
  const averageTimeSpent = Math.round(Number(data?.avgTimeSeconds ?? 0) || 0)
  const quickDropoffRate = Number(data?.exitBefore30s ?? 0)

  const xAxis = data?.graphData?.xAxis ?? { type: 'category', data: [] }
  const rawSeries = Array.isArray(data?.graphData?.yAxis?.data)
    ? data.graphData.yAxis.data
    : []
  const seriesData = rawSeries.map(value => Math.round(Number(value) || 0))

  return {
    count: { averageTimeSpent, quickDropoffRate },
    graph: {
      xAxis,
      yAxis: [
        {
          name: 'Average Time',
          data: seriesData,
        },
      ],
    },
  }
}

/**
 * External Analytics Stats Adapter
 * Implements StatsAdapterInterface for external tracking analytics
 */
export class ExternalAnalyticsStatsAdapter implements StatsAdapterInterface {

  /**
   * Get count for specific event type
   * @param params - Count adapter parameters
   * @returns Promise with count object
   */
  async getCount(params: GetCountAdapterParams): Promise<{ count: number }> {
    try {
      // Reuse funnel "page_engagement" card for External Analytics by mapping
      // it to the external tracking average-time endpoint.
      if (params.eventType === 'page_engagement') {
        const { count } = await getPageEngagementAnalytics(params)
        return { count: count as any }
      }

      const adaptedParams = {
        ...adaptCommonParams(params),
        unique: params.unique,
      }

      const response = await ExternalAnalyticsService.getCount(adaptedParams)
      return { count: response?.data?.count || 0 }
    } catch (error) {
      console.error('Failed to get external analytics count:', error)
      return { count: 0 }
    }
  }

  /**
   * Get graph data for time series visualization
   * @param params - Graph adapter parameters
   * @returns Promise with graph data transformed for ChartComponent
   */
  async getCountStatsGraph(
    params: GetCountStatsGraphAdapterParams
  ): Promise<any> {
    try {
      if (params.eventType === 'page_engagement') {
        const { graph } = await getPageEngagementAnalytics(
          params as GetCountAdapterParams
        )
        return graph
      }

      const adaptedParams = {
        ...adaptCommonParams(params),
        unique: params.unique,
      }

      const response = await ExternalAnalyticsService.getGraphData(
        adaptedParams
      )
      const data = response?.data

      if (!data) return null

      if (Array.isArray(data.yAxis)) {
        return {
          xAxis: data.xAxis,
          yAxis: data.yAxis,
        }
      }

      // Transform legacy yAxis object to array of series for ChartComponent
      const yAxisSeries: Array<{ name: string; data: number[] }> = []
      const seriesNameMap: Record<string, string> = {
        total_page_views: 'Total Page Views',
        unique_users: 'Unique Users',
        total_form_views: 'Total Form Views',
        responses: 'Responses',
        completion_rate: 'Opt-in Conversion Rate',
      }

      const primaryName =
        seriesNameMap[data.yAxis?.type] ||
        seriesNameMap[params.eventType] ||
        data.yAxis?.type ||
        params.eventType

      if (data.yAxis?.data) {
        yAxisSeries.push({
          name: primaryName,
          data: data.yAxis.data,
        })
      }

      if (data.yAxis?.uniqueData) {
        const uniqueLabel = seriesNameMap.unique_users || 'Unique Users'
        yAxisSeries.push({
          name: uniqueLabel,
          data: data.yAxis.uniqueData,
        })
      }

      return {
        xAxis: data.xAxis,
        yAxis: yAxisSeries,
      }
    } catch (error) {
      console.error('Failed to get external analytics graph data:', error)
      return null
    }
  }

  /**
   * Get stats list with pagination
   * @param params - List adapter parameters
   * @returns Promise with list data and column headings
   */
  async getCountStatsList(params: GetCountStatsListAdapterParams): Promise<{
    columnsHeading: any[]
    count: number
    list: any[]
  }> {
    try {
      const columnsHeading = [
        {
          titleKey: 'stats.externalAnalytics.formName',
          key: 'name',
          render(row: any) {
            return h(
              UITextSmMedium,
              {
                class: 'w-[400px]',
              },
              {
                default: () => row.name || '-',
              }
            )
          },
        },
        {
          titleKey: 'stats.externalAnalytics.lastUpdated',
          key: 'lastUpdated',
          render(row: any) {
            return h(
              UITextSmMedium,
              {
                class: 'w-[400px]',
              },
              {
                default: () =>
                  row.lastUpdated
                    ? dayjs(row.lastUpdated).format('MMM DD, YYYY')
                    : '-',
              }
            )
          },
        },
        {
          titleKey: params.eventType,
          key: 'count',
          render(row: any) {
            let formattedCount = row.count || '-'

            if (params.eventType === 'completion_rate') {
              formattedCount = `${(row.count * 100).toFixed(2)}%`
            }

            return h(
              UITextSmMedium,
              {},
              {
                default: () => formattedCount,
              }
            )
          },
        },
      ]

      const filterParams = getFilterParams()
      const response = await ExternalAnalyticsService.getStatsList({
        locationId: params.locationId,
        fromDate: params.fromDate,
        toDate: params.toDate,
        eventType: params.eventType,
        skip: params.offset,
        limit: params.limit,
        ...filterParams,
      })

      return {
        columnsHeading,
        count: response?.data?.total || 0,
        list: response?.data?.list || [],
      }
    } catch (error) {
      console.error('Failed to get external analytics stats list:', error)
      return { columnsHeading: [], count: 0, list: [] }
    }
  }

  /**
   * Get entity count split (pages/forms breakdown)
   * @param params - Entity count parameters
   * @returns Promise with count and device split data
   */
  async getEachEntityCount(params: EntityCountParams): Promise<{
    countSplit: { entity: string; data: any[] }
    deviceSplit: { data: any[] }
  }> {
    try {
      const response = await ExternalAnalyticsService.getEntityCount(
        adaptCommonParams(params)
      )
      return (
        response?.data || {
          countSplit: { entity: 'page', data: [] },
          deviceSplit: { data: [] },
        }
      )
    } catch (error) {
      console.error('Failed to get external analytics entity count:', error)
      return {
        countSplit: { entity: 'page', data: [] },
        deviceSplit: { data: [] },
      }
    }
  }

  /**
   * Get top user data (browsers, IPs, locations)
   * @param params - Count adapter parameters
   * @returns Promise with top user data
   */
  async getTopUserData(params: GetCountAdapterParams): Promise<{
    browsers: any[]
    ip: any[]
    countries: any[]
    cities: any[]
    regions: any[]
  }> {
    try {
      const response = await ExternalAnalyticsService.getTopUserData(
        adaptCommonParams(params)
      )
      return (
        response?.data || {
          browsers: [],
          ip: [],
          countries: [],
          cities: [],
          regions: [],
        }
      )
    } catch (error) {
      console.error('Failed to get external analytics top user data:', error)
      return {
        browsers: [],
        ip: [],
        countries: [],
        cities: [],
        regions: [],
      }
    }
  }
}
