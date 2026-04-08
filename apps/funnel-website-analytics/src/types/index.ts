import { ANALYTICS_TYPE } from '@/helper/const'

export type EventType =
  | 'page_view'
  | 'optin'
  | 'sale'
  | 'optin_conversion_rate'
  | 'qr_scan'
  | 'total_views'
  | 'responses'
  | 'average_time'
  | 'completion_rate'
  | 'blog_link_click'
  | 'author_link_click'
  | 'traffic_source'
  | 'webinar'
  | 'recurring_webinar'
  | 'video'
  | 'total_page_views'
  | 'unique_users'
  | 'total_form_views'
  | 'page_engagement'
export type AnalyticsType = (typeof ANALYTICS_TYPE)[keyof typeof ANALYTICS_TYPE]

// add the new event type here if needed for new analytics

export enum FilterOperator {
  IN = 'in',
  NOT_IN = 'not_in',
}

export enum FilterGroupType {
  AND = 'AND',
  OR = 'OR',
}

export type FilterField =
  | 'city'
  | 'region'
  | 'country'
  | 'pageId'
  | 'browser'
  | 'deviceType'
  | 'device'
  | 'trafficSource'
  | 'trafficChannel'

export interface FilterCondition {
  field: FilterField
  operator: FilterOperator
  value?: string[]
}

export interface FilterGroup {
  group: FilterGroupType
  filters: FilterCondition[]
}

export interface AdvancedFilters {
  group: FilterGroupType
  filters: FilterGroup[]
}

export interface FilterFieldOption {
  field: FilterField
  labelKey: string
  label?: (value: string) => string
  renderLabel?: (value: string) => any
  infiniteScroll?: boolean
  searchable?: boolean
}
