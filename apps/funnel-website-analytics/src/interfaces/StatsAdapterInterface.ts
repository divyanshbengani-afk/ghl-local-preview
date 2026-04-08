import { AnalyticsType, EventType, FilterField } from '@/types'

export type GetCountAdapterParams = {
  locationId: string
  fromDate: string
  toDate: string
  eventType: EventType
  entityId: string
  type: AnalyticsType
  unique?: boolean
  sessionBreakdown?: boolean
}

export type GetVideoStatsAdapterParams = {
  locationId: string
  fromDate: string
  toDate: string
  eventType: EventType
  entityId: string
  type: AnalyticsType
  unique?: boolean
  includeGraphData?: boolean
}

export type GetCountStatsGraphAdapterParams = {
  locationId: string
  fromDate: string
  toDate: string
  entityId: string
  eventType: EventType
  type: AnalyticsType
  unique: boolean
}

export type GetCountStatsListAdapterParams = {
  locationId: string
  fromDate: string
  toDate: string
  eventType: EventType
  type: AnalyticsType
  offset: number
  limit: number
}

export type GetCountStatsListResponse = {
  count: number
  list: any[]
  columnsHeading: any[]
}

export type EntityCountParams = {
  eventType: EventType
  locationId: string
  entityId: string
  fromDate: string
  toDate: string
  type: AnalyticsType
}

export interface ICountSplitData {
  id: string
  name: string
  value: string
}

export type IBlogLinkAnalytics = {
  eventType: EventType
  locationId: string
  funnelId: string
  fromDate: string
  toDate: string
  type: AnalyticsType
}

export type GetFieldFilterValuesAdapterParams = {
  locationId: string
  fromDate: string
  toDate: string
  entityId: string
  type: AnalyticsType
  field: FilterField
  limit?: number
  offset?: number
  search?: string
}
export interface StatsAdapterInterface {
  getCount(params: GetCountAdapterParams): Promise<any>
  getCountStatsGraph(params: GetCountStatsGraphAdapterParams): Promise<any>
  getCountStatsList(params: GetCountStatsListAdapterParams): Promise<GetCountStatsListResponse>
  getEachEntityCount?(
    params: EntityCountParams
  ): Promise<{ countSplit: { entity: string; data: ICountSplitData[] }; deviceSplit?: { data: ICountSplitData[] } }>
  getDeviceSplit?(params: EntityCountParams): Promise<{ deviceSplit: ICountSplitData[] }>
  getTopUserData?(params: GetCountAdapterParams): Promise<{
    browsers: any
    ip: any
    countries: any
    cities: any
    regions: any
  }>
  getTopCategoryAndPost?(params: EntityCountParams): Promise<{ categoryStats: any; blogPostStats: any }>
  getBlogTypeRatio?(params: EntityCountParams): Promise<{ countByType: any }>
  getBlogStats?(locationId: string): Promise<{
    totalBlogPosts: number
    uniqueBlogCount: number
  }>
  getBlogLinkAnalytics?(params: IBlogLinkAnalytics): Promise<{
    blogLinkAnalytics: any
    authorLinkAnalytics: any
  }>
  getBlogAuthor?(locationId: string): Promise<{
    authors: any
  }>
  getVideoStats?(params: GetVideoStatsAdapterParams): Promise<any>
  getWebinarSessionStats?(params: GetCountAdapterParams): Promise<any>
  getFieldFilterValues?(params: GetFieldFilterValuesAdapterParams): Promise<{
    field: FilterField
    values: { value: string; label?: string }[]
  }>
}
