import { ANALYTICS_TYPE } from '@/helper/const'
import { FilterField, FilterGroupType, FilterOperator } from '@/types'
import { vi } from 'vitest'

export const createMockParentStore = (locationId = 'loc-1') => ({
  state: {
    locations: {
      currentLocation: { id: locationId },
    },
  },
})

export const createMockAdapter = (
  values: { value: string; label?: string }[] = [],
) => ({
  getFieldFilterValues: vi.fn().mockResolvedValue({
    field: 'city' as FilterField,
    values,
  }),
  getCount: vi.fn().mockResolvedValue({ count: 0 }),
  getCountStatsGraph: vi.fn().mockResolvedValue({}),
  getCountStatsList: vi
    .fn()
    .mockResolvedValue({ count: 0, list: [], columnsHeading: [] }),
})

export const createMockFormRef = () => ({
  value: {
    validate: vi.fn().mockResolvedValue(undefined),
    restoreValidation: vi.fn(),
  },
})

export const createFilterCondition = (
  overrides: Partial<{
    field: FilterField
    operator: FilterOperator
    value: string[]
  }> = {},
) => ({
  field: 'city' as FilterField,
  operator: FilterOperator.IN,
  value: ['New York'],
  ...overrides,
})

export const createFilterGroup = (conditions = 1) => ({
  group: FilterGroupType.AND,
  filters: Array.from({ length: conditions }, () => createFilterCondition()),
})

export const DEFAULT_FILTER_FIELDS = [
  { field: 'city' as FilterField, labelKey: 'filters.fields.city' },
  { field: 'region' as FilterField, labelKey: 'filters.fields.region' },
  {
    field: 'country' as FilterField,
    labelKey: 'filters.fields.country',
    renderLabel: (v: string) => v,
  },
  {
    field: 'pageId' as FilterField,
    labelKey: 'filters.fields.pageId',
    infiniteScroll: true,
    searchable: true,
  },
  { field: 'browser' as FilterField, labelKey: 'filters.fields.browser' },
]

export const MOCK_PINIA_STATE = {
  funnelWebsiteAnalytics: {
    type: ANALYTICS_TYPE.FUNNEL,
    entityId: 'entity-1',
    start: new Date('2026-01-01').valueOf(),
    end: new Date('2026-01-14').valueOf(),
    advancedFilters: { group: FilterGroupType.OR, filters: [] },
    filterFields: DEFAULT_FILTER_FIELDS,
    fieldValueCache: {},
    selectedFieldValueOptions: {},
    tab: 'page_view',
    tabName: 'page_view',
    options: [],
    loader: false,
    currencySymbol: '$',
    cachedCounts: {},
    apiRequests: {},
    entityFlags: {},
    externalAnalyticsFilters: {
      selectedForm: null,
      selectedPage: null,
      selectedDomain: null,
      availableForms: [],
      availablePages: [],
      availableDomains: [],
    },
  },
}
