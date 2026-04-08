import { StatsAdapterFactory } from '@/factory/StatsAdapterFactory'
import { ANALYTICS_TYPE } from '@/helper/const'
import { getCountryLabelRenderer, getDeviceLabelRenderer } from '@/helper/filter-label'
import { AdvancedFilters, AnalyticsType, EventType, FilterFieldOption, FilterGroupType } from '@/types'
import { unwrapValue } from '@platform-ui/vue-compat-utils'
import moment from 'moment'
import { defineStore } from 'pinia'
import { useRouter } from 'vue-router'
export const listenEvents = ['type', 'entityId', 'start', 'end', 'tab']

/**
 * Interface for filter option (form/page)
 */
export interface FilterOption {
  value: string
  label: string
}

/** Cache entry for advanced filter field value options (used by AdvancedFilters) */
export interface FieldValueCacheEntry {
  data: { label: string; value: string; renderOption?: (value: string) => unknown }[]
  timestamp: number
  loading: boolean
  offset: number
  hasMore: boolean
  searchQuery: string
  /** True after a failed fetch; used with retries to cap retries */
  failed?: boolean
  /** Number of fetch failures for this key; fetch is skipped when >= max (e.g. 5) */
  retries?: number
}

/**
 * Interface for external analytics filters state
 */
export interface ExternalAnalyticsFilters {
  selectedForm: string | null
  selectedPage: string | null
  selectedDomain: string | null
  availableForms: FilterOption[]
  availablePages: FilterOption[]
  availableDomains: FilterOption[]
}

interface tabOption {
  titleKey: string
  event: EventType
  value: string
}

export const defaultTabOptions: tabOption[] = [
  {
    titleKey: 'page_view',
    event: 'page_view' as EventType,
    value: 'pageView',
  },
  {
    titleKey: 'optin',
    event: 'optin' as EventType,
    value: 'optin',
  },
  {
    titleKey: 'sale',
    event: 'sale' as EventType,
    value: 'sale',
  },
  {
    titleKey: 'optin_conversion_rate',
    event: 'optin_conversion_rate' as EventType,
    value: 'optin_conversion_rate',
  },
]

export const formSurveyTabOptions: tabOption[] = [
  {
    titleKey: 'total_views',
    event: 'total_views' as EventType,
    value: 'totalViews',
  },
  {
    titleKey: 'responses',
    event: 'responses' as EventType,
    value: 'responses',
  },
  {
    titleKey: 'average_time',
    event: 'average_time' as EventType,
    value: 'averageTime',
  },
  {
    titleKey: 'completion_rate',
    event: 'completion_rate' as EventType,
    value: 'completionRate',
  },
]

export const externalAnalyticsPageTabOptions: tabOption[] = [
  {
    titleKey: 'total_page_views',
    event: 'total_page_views' as EventType,
    value: 'totalPageViews',
  },
]

export const externalAnalyticsFormTabOptions: tabOption[] = [
  {
    titleKey: 'total_form_views',
    event: 'total_form_views' as EventType,
    value: 'totalFormViews',
  },
  {
    titleKey: 'responses',
    event: 'responses' as EventType,
    value: 'responses',
  },
  {
    titleKey: 'completion_rate',
    event: 'completion_rate' as EventType,
    value: 'completionRate',
  },
]

export const externalAnalyticsTabOptions: tabOption[] = [...externalAnalyticsPageTabOptions, ...externalAnalyticsFormTabOptions]

// tab options can be different for different analytics type
// For new analytics, add the tab options here
export const tabOptionsMap: Record<string, tabOption[]> = {
  [ANALYTICS_TYPE.FUNNEL]: defaultTabOptions,
  [ANALYTICS_TYPE.WEBSITE]: defaultTabOptions,
  [ANALYTICS_TYPE.QR_CODE]: [
    {
      titleKey: 'qr_scan',
      event: 'qr_scan' as EventType,
      value: 'qrScan',
    },
  ],
  [ANALYTICS_TYPE.FORM]: formSurveyTabOptions,
  [ANALYTICS_TYPE.SURVEY]: formSurveyTabOptions,
  [ANALYTICS_TYPE.WEBINAR]: [
    {
      titleKey: 'page_view',
      event: 'page_view' as EventType,
      value: 'pageView',
    },
    {
      titleKey: 'webinar',
      event: 'webinar' as EventType,
      value: 'webinar',
    },
    {
      titleKey: 'recurring_webinar',
      event: 'recurring_webinar' as EventType,
      value: 'recurringWebinar',
    },
  ],
  [ANALYTICS_TYPE.BLOG]: defaultTabOptions,
  [ANALYTICS_TYPE.EXTERNAL_ANALYTICS]: externalAnalyticsTabOptions,
}

// default tab for each analytics type
export const defaultTabMap: Record<string, EventType> = {
  [ANALYTICS_TYPE.FUNNEL]: 'page_view',
  [ANALYTICS_TYPE.WEBSITE]: 'page_view',
  [ANALYTICS_TYPE.QR_CODE]: 'qr_scan',
  [ANALYTICS_TYPE.FORM]: 'total_views',
  [ANALYTICS_TYPE.WEBINAR]: 'page_view',
  [ANALYTICS_TYPE.BLOG]: 'page_view',
  [ANALYTICS_TYPE.EXTERNAL_ANALYTICS]: 'total_page_views',
  [ANALYTICS_TYPE.SURVEY]: 'total_views',
}

export const getFilterFieldsByType = (type: AnalyticsType): FilterFieldOption[] => {
  switch (type) {
    case ANALYTICS_TYPE.FUNNEL:
    case ANALYTICS_TYPE.WEBSITE:
    case ANALYTICS_TYPE.WEBINAR:
      return [
        { field: 'city', labelKey: 'filters.fields.city' },
        { field: 'region', labelKey: 'filters.fields.region' },
        {
          field: 'country',
          labelKey: 'filters.fields.country',
          renderLabel: getCountryLabelRenderer,
        },
        {
          field: 'pageId',
          labelKey: 'filters.fields.pageId',
          infiniteScroll: true,
          searchable: true,
        },
        { field: 'browser', labelKey: 'filters.fields.browser' },
        {
          field: 'deviceType',
          labelKey: 'filters.fields.deviceType',
          renderLabel: getDeviceLabelRenderer,
        },
        { field: 'trafficSource', labelKey: 'filters.fields.trafficSource' },
        { field: 'trafficChannel', labelKey: 'filters.fields.trafficChannel' },
      ]
    default:
      return []
  }
}

const getCacheKey = (event: EventType, unique: boolean) => {
  return `${event}_${unique ? 'unique' : 'total'}`
}

export const useFilters = defineStore('funnelWebsiteAnalytics', {
  state: () => {
    const router = useRouter()
    const type: AnalyticsType = unwrapValue(router?.currentRoute)?.query?.type ?? ANALYTICS_TYPE.FUNNEL
    const tab: EventType =
      tabOptionsMap[type].find((tabItem: any) => tabItem.event === unwrapValue(router?.currentRoute)?.query?.tab)?.event ||
      defaultTabMap[type]

    const options = tabOptionsMap[type]
    const tabName = options.find((tabItem: any) => tabItem.event === tab)?.titleKey ?? 'page_view'

    const today = moment()

    const entityId = unwrapValue(router?.currentRoute)?.query?.entityId ?? ''
    const start = moment(unwrapValue(router?.currentRoute)?.query?.start ?? today.subtract(2, 'weeks')).valueOf()
    const end = moment(unwrapValue(router?.currentRoute)?.query?.end).valueOf()
    const loader = false
    const currencySymbol = '$'

    // Store cached counts for each event type
    const cachedCounts: Record<string, { count: number; previousCount: number }> = {}

    const apiRequests: Record<string, Promise<any>> = {}

    // External analytics filters state
    const externalAnalyticsFilters: ExternalAnalyticsFilters = {
      selectedForm: null,
      selectedPage: null,
      selectedDomain: null,
      availableForms: [],
      availablePages: [],
      availableDomains: [],
    }

    const advancedFilters: AdvancedFilters = {
      group: FilterGroupType.OR,
      filters: [],
    }
    const filterFields: FilterFieldOption[] = getFilterFieldsByType(type)

    /** Cache for advanced filter field options (keyed by getCacheKey from AdvancedFilters) */
    const fieldValueCache: Record<string, FieldValueCacheEntry> = {}
    /** Full option objects for currently selected values per field; key = `${type}-${field}`. Cleared only when type changes. */
    const selectedFieldValueOptions: Record<string, FieldValueCacheEntry['data']> = {}

    return {
      type,
      options,
      entityId,
      start,
      end,
      tab,
      tabName,
      loader,
      currencySymbol,
      cachedCounts,
      apiRequests,
      entityFlags: {},
      externalAnalyticsFilters,
      advancedFilters,
      filterFields,
      fieldValueCache,
      selectedFieldValueOptions,
    }
  },
  getters: {
    getDateFilters() {
      const from = moment(this.start)
      const to = moment(this.end)

      const diff = to.diff(from, 'days')
      return {
        current: {
          start: from.format('YYYY-MM-DD'),
          end: to.format('YYYY-MM-DD'),
        },
        previous: {
          start: from.subtract(diff, 'days').subtract(1, 'days').format('YYYY-MM-DD'),
          end: to.subtract(diff, 'days').subtract(1, 'days').format('YYYY-MM-DD'),
        },
      }
    },
    getCachedCounts(state) {
      return (event: EventType, unique: boolean) => {
        const key = `${event}_${unique ? 'unique' : 'total'}`
        return state.cachedCounts[key] || { count: null, previousCount: null }
      }
    },
    /**
     * Get the count of active external analytics filters
     * @returns Number of active filters (form/page/domain selected)
     */
    getActiveFiltersCount(): number {
      let count = 0
      if (this.externalAnalyticsFilters.selectedForm) count++
      if (this.externalAnalyticsFilters.selectedPage) count++
      if (this.externalAnalyticsFilters.selectedDomain) count++
      return count
    },
    /**
     * Compute tab options based on external analytics filter selection
     * - Page selected + Form not selected → Show only page views tab
     * - Form selected + Page not selected → Show form-related tabs
     * - Both selected OR both not selected → Show all tabs
     * @returns Array of tab options based on current filter state
     */
    getExternalAnalyticsTabOptions(): tabOption[] {
      if (this.type !== ANALYTICS_TYPE.EXTERNAL_ANALYTICS) {
        return tabOptionsMap[this.type] || defaultTabOptions
      }

      const { selectedForm, selectedPage } = this.externalAnalyticsFilters
      const hasFormFilter = !!selectedForm
      const hasPageFilter = !!selectedPage

      // Both selected OR both not selected → Show all tabs (default view)
      if ((hasFormFilter && hasPageFilter) || (!hasFormFilter && !hasPageFilter)) {
        return externalAnalyticsTabOptions
      }

      // Page selected but Form not selected → Show only page views tab
      if (hasPageFilter && !hasFormFilter) {
        return externalAnalyticsPageTabOptions
      }

      // Form selected but Page not selected → Show form-related tabs
      if (hasFormFilter && !hasPageFilter) {
        return externalAnalyticsFormTabOptions
      }

      return externalAnalyticsTabOptions
    },
  },
  actions: {
    setAdvancedFilters(filters: AdvancedFilters) {
      this.advancedFilters = filters
    },
    getFieldValueCacheEntry(key: string): FieldValueCacheEntry | undefined {
      return this.fieldValueCache[key]
    },
    setFieldValueCacheEntry(key: string, value: FieldValueCacheEntry) {
      this.fieldValueCache[key] = value
    },
    removeFieldValueCacheEntry(key: string) {
      delete this.fieldValueCache[key]
    },
    /**
     * Clear fetched field-value cache. When typeChanged is true, also clears stored selected options.
     * When only entityId/date change, selected options are kept so dropdowns still show selected labels.
     */
    clearFieldValueCache(typeChanged?: boolean) {
      this.fieldValueCache = {}
      if (typeChanged) {
        this.selectedFieldValueOptions = {}
      }
    },
    getSelectedFieldValueOptions(field: string): FieldValueCacheEntry['data'] {
      const key = `${this.type}-${field}`
      return this.selectedFieldValueOptions[key] ?? []
    },
    setSelectedFieldValueOptions(field: string, options: FieldValueCacheEntry['data']) {
      const key = `${this.type}-${field}`
      if (!options?.length) {
        delete this.selectedFieldValueOptions[key]
      } else {
        this.selectedFieldValueOptions[key] = options
      }
    },
    setEntityFlags(flags: Record<string, boolean>) {
      // Ensure booleans; default to true when undefined
      this.entityFlags = { ...this.entityFlags, ...flags }
    },
    /**
     * Set the form filter for external analytics
     * @param formId - Form identifier or null to clear
     */
    setExternalFormFilter(formId: string | null) {
      this.externalAnalyticsFilters.selectedForm = formId
      this.updateTabsForExternalAnalytics()
    },
    /**
     * Set the page filter for external analytics
     * @param pageId - Page identifier or null to clear
     */
    setExternalPageFilter(pageId: string | null) {
      this.externalAnalyticsFilters.selectedPage = pageId
      this.updateTabsForExternalAnalytics()
    },
    /**
     * Set the domain filter for external analytics
     * @param domain - Domain value or null to clear
     */
    setExternalDomainFilter(domain: string | null) {
      this.externalAnalyticsFilters.selectedDomain = domain
    },
    /**
     * Clear all external analytics filters
     */
    clearExternalFilters() {
      this.externalAnalyticsFilters.selectedForm = null
      this.externalAnalyticsFilters.selectedPage = null
      this.externalAnalyticsFilters.selectedDomain = null
      this.updateTabsForExternalAnalytics()
    },
    /**
     * Set available filter options from backend
     * @param forms - Array of form options
     * @param pages - Array of page options
     * @param domains - Array of domain options
     */
    setExternalFilterOptions(forms: FilterOption[], pages: FilterOption[], domains: FilterOption[]) {
      this.externalAnalyticsFilters.availableForms = forms
      this.externalAnalyticsFilters.availablePages = pages
      this.externalAnalyticsFilters.availableDomains = domains
    },
    /**
     * Update tabs when external analytics filters change
     * Ensures the current tab is valid for the new filter state
     */
    updateTabsForExternalAnalytics() {
      if (this.type !== ANALYTICS_TYPE.EXTERNAL_ANALYTICS) return

      const newOptions = this.getExternalAnalyticsTabOptions
      this.options = newOptions

      // Check if current tab is still valid
      const isCurrentTabValid = newOptions.some(opt => opt.event === this.tab)

      if (!isCurrentTabValid && newOptions.length > 0) {
        // Switch to the first available tab
        this.tab = newOptions[0].event
        this.tabName = newOptions[0].titleKey
      }
    },
    getShortcuts(days: number) {
      const router = useRouter()
      return [
        moment(unwrapValue(router?.currentRoute)?.query?.start).subtract(days, 'days').valueOf(),
        moment(unwrapValue(router?.currentRoute)?.query?.end).valueOf(),
      ]
    },
    generateShortcuts() {
      return {
        last7Days: this.getShortcuts(7),
        last14Days: this.getShortcuts(14),
        last30Days: this.getShortcuts(30),
        last60Days: this.getShortcuts(60),
        last90Days: this.getShortcuts(90),
      }
    },
    async fetchCounts(event: EventType, payload: any) {
      const key = getCacheKey(event, payload.unique)

      if (this.apiRequests[key]) {
        return this.apiRequests[key]
      }

      // check if cached counts data
      const cachedData = this.cachedCounts[key]

      if (cachedData && typeof cachedData.count === 'number' && typeof cachedData.previousCount === 'number') {
        return Promise.resolve(cachedData)
      }
      if (payload.type === ANALYTICS_TYPE.BLOG) {
        return false
      }
      const service = StatsAdapterFactory(payload.type)

      // Helper to build params for count requests
      const buildCountParams = (dateRange: { start: string; end: string }) => ({
        locationId: payload.locationId,
        fromDate: dateRange.start,
        toDate: dateRange.end,
        eventType: event,
        entityId: payload.entityId,
        type: payload.type,
        unique: payload.unique,
      })

      // Helper to call appropriate service method
      const fetchCount = (dateRange: { start: string; end: string }) => {
        const params = buildCountParams(dateRange)
        return event === 'video'
          ? service.getVideoStats({
              ...params,
              includeGraphData: payload.includeGraphData,
            })
          : service.getCount(params)
      }

      // Fetch current period data
      const currentCountPromise = fetchCount(payload.current)

      // Store the API promise in the state to prevent concurrent requests
      this.apiRequests[key] = currentCountPromise
        .then(async currentData => {
          // Fetch previous period data
          const previousPeriodCount = await fetchCount(payload.previous)

          const result = {
            count: currentData.count,
            previousCount: previousPeriodCount.count,
          }

          this.cachedCounts[key] = result

          // Once the API call completes, remove the ongoing request
          delete this.apiRequests[key]

          return result
        })
        .catch(err => {
          delete this.apiRequests[key]
          throw err
        })

      return this.apiRequests[key]
    },
    clearCachedCounts(event: EventType, unique: boolean) {
      const key = getCacheKey(event, unique)
      this.cachedCounts[key] = {
        count: null,
        previousCount: null,
      }
    },
  },
})
