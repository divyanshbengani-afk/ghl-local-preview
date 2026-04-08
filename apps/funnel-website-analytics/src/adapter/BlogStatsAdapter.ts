import {
  EntityCountParams,
  GetCountAdapterParams,
  GetCountStatsGraphAdapterParams,
  IBlogLinkAnalytics,
  StatsAdapterInterface,
} from '@/interfaces/StatsAdapterInterface'

import { BlogServices as BlogService } from '../service/BlogService'
import { StatsServices as FunnelStatsService } from '../service/StatsServices'

export class BlogStatsAdapter implements StatsAdapterInterface {
  async getCount(params: GetCountAdapterParams) {
    try {
      const { locationId, fromDate, toDate, eventType, entityId, type } = params

      const { data } = await FunnelStatsService.getCount({
        locationId,
        fromDate,
        toDate,
        eventType,
        funnelId: entityId,
        type,
      })

      return {
        count:
          params.eventType === 'sale'
            ? data?.saleValue || 0
            : data?.totalCount || 0,
      }
    } catch (error) {
      console.error('Error in BlogStatsAdapter.getCount:', error)
      return { count: 0 }
    }
  }

  async getCountStatsGraph(params: GetCountStatsGraphAdapterParams) {
    try {
      const adaptedParams = { ...params, funnelId: params.entityId }
      delete adaptedParams.entityId
      const { data } = await FunnelStatsService.getCountStatsGraph(
        adaptedParams
      )
      return data
    } catch (error) {
      console.error('Error in BlogStatsAdapter.getCountStatsGraph:', error)
      return { data: [] }
    }
  }

  async getEachEntityCount(params: EntityCountParams) {
    try {
      const adaptedParams = { ...params, funnelId: params.entityId }
      delete adaptedParams.entityId
      const { data } = await FunnelStatsService.getEntityCount(adaptedParams)
      return data
    } catch (error) {
      console.error('Error in BlogStatsAdapter.getEachEntityCount:', error)
      return {
        countSplit: { entity: '', data: [] },
      }
    }
  }

  async getDeviceSplit(params: EntityCountParams) {
    try {
      const adaptedParams = { ...params, funnelId: params.entityId }
      delete adaptedParams.entityId
      const { data } = await FunnelStatsService.getDeviceSplit(adaptedParams)
      return data
    } catch (error) {
      console.error('Error in BlogStatsAdapter.getDeviceSplit:', error)
      return {
        deviceSplit: [],
      }
    }
  }

  async getTopCategoryAndPost(params: EntityCountParams) {
    try {
      const adaptedParams = { ...params, funnelId: params.entityId }
      delete adaptedParams.entityId
      const { data } = await FunnelStatsService.getTopCategoryAndPost(
        adaptedParams
      )
      return data
    } catch (error) {
      console.error('Error in BlogStatsAdapter.getTopCategoryAndPost:', error)
      return {
        categoryStats: [],
        blogPostStats: [],
      }
    }
  }

  async getBlogTypeRatio(params: EntityCountParams) {
    try {
      const adaptedParams = { ...params, blogId: params.entityId }
      delete adaptedParams.entityId
      delete adaptedParams.eventType
      delete adaptedParams.type
      const { data } = await BlogService.getBlogTypeRatio(adaptedParams)
      return data
    } catch (error) {
      console.error('Error in BlogStatsAdapter.getBlogTypeRatio:', error)
      return { countByType: [] }
    }
  }

  async getBlogStats(locationId: string) {
    try {
      const { data } = await BlogService.getBlogStats(locationId)
      return data
    } catch (error) {
      console.error('Error in BlogStatsAdapter.getBlogStats:', error)
      return {
        totalBlogPosts: 0,
        uniqueBlogCount: 0,
      }
    }
  }
  async getBlogAuthor(locationId: string) {
    try {
      const { data } = await BlogService.getBlogAuthor(locationId)
      return data
    } catch (error) {
      console.error('Error in BlogStatsAdapter.getBlogAuthor:', error)
      return {
        authorStats: [],
      }
    }
  }

  async getBlogLinkAnalytics(params: IBlogLinkAnalytics) {
    try {
      const adaptedParams = { ...params, entityId: params.funnelId }
      delete adaptedParams.funnelId
      const { data } = await FunnelStatsService.getBlogLinkAnalytics(
        adaptedParams
      )
      return data
    } catch (error) {
      console.error('Error in BlogStatsAdapter.getBlogLinkAnalytics:', error)
      return {
        blogLinkAnalytics: [],
        authorLinkAnalytics: [],
      }
    }
  }

  async getTopUserData(params: GetCountAdapterParams) {
    try {
      const { locationId, fromDate, toDate, eventType, entityId, type } = params

      const { data } = await FunnelStatsService.getTopUserData({
        locationId,
        fromDate,
        toDate,
        eventType,
        funnelId: entityId,
        type,
      })

      return data
    } catch (error) {
      console.error('Error in BlogStatsAdapter.getTopUserData:', error)
      return {
        browsers: [],
        ip: [],
        countries: [],
      }
    }
  }
}
