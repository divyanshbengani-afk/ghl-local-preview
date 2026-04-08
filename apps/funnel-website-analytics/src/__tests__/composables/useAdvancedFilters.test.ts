import { createTestingPinia } from '@pinia/testing'
import { createApp, nextTick } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  CACHE_DURATION,
  MAX_FETCH_RETRIES,
  useAdvancedFilters,
} from '@/composables/useAdvancedFilters'
import { StatsAdapterFactory } from '@/factory/StatsAdapterFactory'
import { useFilters } from '@/store'
import { FilterGroupType, FilterOperator } from '@/types'
import {
  createMockFormRef,
  createMockParentStore,
  MOCK_PINIA_STATE,
} from '../helpers/setup'

vi.mock('@/plugin/vue-i18n', () => ({
  useVueI18n: () => (key: string) => key,
}))

const mockGetFieldFilterValues = vi.fn().mockResolvedValue({
  field: 'city',
  values: [],
})

vi.mock('@/factory/StatsAdapterFactory', () => ({
  StatsAdapterFactory: vi.fn(() => ({
    getFieldFilterValues: mockGetFieldFilterValues,
  })),
}))

const mockedFactory = vi.mocked(StatsAdapterFactory)

vi.mock('vue-router', () => ({
  useRouter: () => ({
    currentRoute: { value: { query: {} } },
  }),
}))

vi.mock('lodash', async () => {
  const lodash: any = await vi.importActual('lodash')
  return {
    default: lodash,
    cloneDeep: lodash.cloneDeep,
    debounce: (fn: (...args: any[]) => any) => {
      const debounced = (...args: any[]) => fn(...args)
      debounced.cancel = vi.fn()
      debounced.flush = vi.fn()
      return debounced
    },
  }
})

function withSetup(
  composableFn: () => any,
  piniaState = MOCK_PINIA_STATE,
) {
  let result: any
  const app = createApp({
    setup() {
      result = composableFn()
      return () => {}
    },
  })
  app.use(
    createTestingPinia({
      initialState: piniaState,
      stubActions: false,
    }),
  )
  app.mount(document.createElement('div'))
  return { result, app }
}

// ─── Cache Logic (Task 3) ───────────────────────────────────────────

describe('useAdvancedFilters — cache logic', () => {
  let result: ReturnType<typeof useAdvancedFilters>
  let app: ReturnType<typeof createApp>
  let filterStore: ReturnType<typeof useFilters>
  const mockStore = createMockParentStore()
  const mockFormRef = createMockFormRef()

  beforeEach(() => {
    const setup = withSetup(() =>
      useAdvancedFilters(mockStore, mockFormRef),
    )
    result = setup.result
    app = setup.app
    filterStore = useFilters()
  })

  afterEach(() => {
    app.unmount()
    vi.restoreAllMocks()
  })

  describe('getCacheKey', () => {
    it('builds key containing field, entityId, type, and search', () => {
      const key = result.getCacheKey('city', 'test')
      expect(key).toContain('city')
      expect(key).toContain('entity-1')
      expect(key).toContain('test')
      expect(key).toContain('funnel')
    })

    it('produces different keys for different search queries', () => {
      expect(result.getCacheKey('city', 'foo')).not.toBe(
        result.getCacheKey('city', 'bar'),
      )
    })

    it('produces different keys for different fields', () => {
      expect(result.getCacheKey('city')).not.toBe(
        result.getCacheKey('region'),
      )
    })
  })

  describe('isCacheValid', () => {
    it('returns false for undefined', () => {
      expect(result.isCacheValid(undefined)).toBe(false)
    })

    it('returns true for loading entry (dedup)', () => {
      expect(
        result.isCacheValid({
          data: [],
          timestamp: Date.now(),
          loading: true,
          offset: 0,
          hasMore: false,
          searchQuery: '',
        }),
      ).toBe(true)
    })

    it('returns false for failed entry', () => {
      expect(
        result.isCacheValid({
          data: [],
          timestamp: Date.now(),
          loading: false,
          offset: 0,
          hasMore: false,
          searchQuery: '',
          failed: true,
        }),
      ).toBe(false)
    })

    it('returns true for fresh non-failed, non-loading entry', () => {
      expect(
        result.isCacheValid({
          data: [],
          timestamp: Date.now(),
          loading: false,
          offset: 0,
          hasMore: false,
          searchQuery: '',
          failed: false,
        }),
      ).toBe(true)
    })

    it('returns false for expired entry', () => {
      expect(
        result.isCacheValid({
          data: [],
          timestamp: Date.now() - CACHE_DURATION - 1,
          loading: false,
          offset: 0,
          hasMore: false,
          searchQuery: '',
          failed: false,
        }),
      ).toBe(false)
    })
  })

  describe('isRetriesExhausted', () => {
    it('returns false for undefined', () => {
      expect(result.isRetriesExhausted(undefined)).toBe(false)
    })

    it('returns false when not failed even with high retries', () => {
      expect(
        result.isRetriesExhausted({
          data: [],
          timestamp: Date.now(),
          loading: false,
          offset: 0,
          hasMore: false,
          searchQuery: '',
          failed: false,
          retries: 10,
        }),
      ).toBe(false)
    })

    it('returns false when failed but retries below max', () => {
      expect(
        result.isRetriesExhausted({
          data: [],
          timestamp: Date.now(),
          loading: false,
          offset: 0,
          hasMore: false,
          searchQuery: '',
          failed: true,
          retries: MAX_FETCH_RETRIES - 1,
        }),
      ).toBe(false)
    })

    it('returns true when failed and retries at max', () => {
      expect(
        result.isRetriesExhausted({
          data: [],
          timestamp: Date.now(),
          loading: false,
          offset: 0,
          hasMore: false,
          searchQuery: '',
          failed: true,
          retries: MAX_FETCH_RETRIES,
        }),
      ).toBe(true)
    })
  })

  describe('isFieldLoading', () => {
    it('returns false when no cache entry', () => {
      expect(result.isFieldLoading('city')).toBe(false)
    })

    it('returns true when cache entry is loading', () => {
      const key = result.getCacheKey('city')
      filterStore.setFieldValueCacheEntry(key, {
        data: [],
        timestamp: Date.now(),
        loading: true,
        offset: 0,
        hasMore: false,
        searchQuery: '',
      })
      expect(result.isFieldLoading('city')).toBe(true)
    })

    it('returns false when cache entry is not loading', () => {
      const key = result.getCacheKey('city')
      filterStore.setFieldValueCacheEntry(key, {
        data: [],
        timestamp: Date.now(),
        loading: false,
        offset: 0,
        hasMore: false,
        searchQuery: '',
      })
      expect(result.isFieldLoading('city')).toBe(false)
    })
  })
})

// ─── Data Fetching (Task 4) ─────────────────────────────────────────

describe('useAdvancedFilters — fetchFieldFilterValues', () => {
  let result: ReturnType<typeof useAdvancedFilters>
  let app: ReturnType<typeof createApp>
  let filterStore: ReturnType<typeof useFilters>
  const mockStore = createMockParentStore()
  const mockFormRef = createMockFormRef()

  beforeEach(() => {
    mockGetFieldFilterValues.mockResolvedValue({
      field: 'city',
      values: [
        { value: 'new-york', label: 'New York' },
        { value: 'los-angeles', label: 'Los Angeles' },
      ],
    })

    mockedFactory.mockReturnValue({
      getFieldFilterValues: mockGetFieldFilterValues,
    } as any)

    const setup = withSetup(() =>
      useAdvancedFilters(mockStore, mockFormRef),
    )
    result = setup.result
    app = setup.app
    filterStore = useFilters()
  })

  afterEach(() => {
    app.unmount()
    vi.restoreAllMocks()
  })

  it('fetches and caches data on success', async () => {
    const data = await result.fetchFieldFilterValues('city')
    expect(data).toHaveLength(2)
    expect(data[0]).toMatchObject({ label: 'New York', value: 'new-york' })

    const key = result.getCacheKey('city')
    const cached = filterStore.getFieldValueCacheEntry(key)
    expect(cached?.loading).toBe(false)
    expect(cached?.failed).toBe(false)
    expect(cached?.retries).toBe(0)
    expect(cached?.data).toHaveLength(2)
  })

  it('returns cached data without API call when cache is valid', async () => {
    await result.fetchFieldFilterValues('city')
    mockGetFieldFilterValues.mockClear()

    const data = await result.fetchFieldFilterValues('city')
    expect(data).toHaveLength(2)
    expect(mockGetFieldFilterValues).not.toHaveBeenCalled()
  })

  it('returns existing data when already loading (dedup)', async () => {
    const key = result.getCacheKey('city')
    filterStore.setFieldValueCacheEntry(key, {
      data: [{ label: 'Cached', value: 'cached' }],
      timestamp: Date.now(),
      loading: true,
      offset: 0,
      hasMore: false,
      searchQuery: '',
    })

    const data = await result.fetchFieldFilterValues('city')
    expect(data).toEqual([{ label: 'Cached', value: 'cached' }])
    expect(mockGetFieldFilterValues).not.toHaveBeenCalled()
  })

  it('returns early without API call when locationId is missing', async () => {
    app.unmount()
    const emptyStore = createMockParentStore('')
    const setup = withSetup(() =>
      useAdvancedFilters(emptyStore, mockFormRef),
    )
    result = setup.result
    app = setup.app
    filterStore = useFilters()

    mockGetFieldFilterValues.mockClear()
    const data = await result.fetchFieldFilterValues('city')
    expect(mockGetFieldFilterValues).not.toHaveBeenCalled()
    expect(data).toEqual([])
  })

  it('returns early when adapter has no getFieldFilterValues', async () => {
    mockedFactory.mockReturnValue({} as any)

    const data = await result.fetchFieldFilterValues('city')
    expect(data).toEqual([])
  })

  it('sets failed=true and increments retries on error', async () => {
    mockGetFieldFilterValues.mockRejectedValue(new Error('API error'))

    const data = await result.fetchFieldFilterValues('city')
    expect(data).toEqual([])

    const key = result.getCacheKey('city')
    const cached = filterStore.getFieldValueCacheEntry(key)
    expect(cached?.failed).toBe(true)
    expect(cached?.retries).toBe(1)
    expect(cached?.loading).toBe(false)
  })

  it('appends data when append=true for paginated fields', async () => {
    const key = result.getCacheKey('pageId')
    filterStore.setFieldValueCacheEntry(key, {
      data: [{ label: 'Page 1', value: 'p1' }],
      timestamp: Date.now(),
      loading: false,
      offset: 1,
      hasMore: true,
      searchQuery: '',
      failed: false,
      retries: 0,
    })

    mockGetFieldFilterValues.mockResolvedValue({
      field: 'pageId',
      values: [{ value: 'p2', label: 'Page 2' }],
    })

    const data = await result.fetchFieldFilterValues('pageId', 1, '', true)
    expect(data).toHaveLength(2)
    expect(data[0]).toMatchObject({ value: 'p1' })
    expect(data[1]).toMatchObject({ value: 'p2' })
  })

  it('sets hasMore=true when paginated result equals PAGE_LIMIT', async () => {
    const fullPage = Array.from({ length: 20 }, (_, i) => ({
      value: `p-${i}`,
      label: `Page ${i}`,
    }))
    mockGetFieldFilterValues.mockResolvedValue({
      field: 'pageId',
      values: fullPage,
    })

    await result.fetchFieldFilterValues('pageId', 0, '', false)

    const key = result.getCacheKey('pageId')
    const cached = filterStore.getFieldValueCacheEntry(key)
    expect(cached?.hasMore).toBe(true)
  })

  it('falls back to item.value as label when no labelTransform and no item.label', async () => {
    mockGetFieldFilterValues.mockResolvedValue({
      field: 'city',
      values: [{ value: 'unknown-city' }],
    })

    const data = await result.fetchFieldFilterValues('city')
    expect(data[0]).toMatchObject({ label: 'unknown-city', value: 'unknown-city' })
  })
})

// ─── getValueOptions / sync / handleValueChange (Task 5) ────────────

describe('useAdvancedFilters — getValueOptions', () => {
  let result: ReturnType<typeof useAdvancedFilters>
  let app: ReturnType<typeof createApp>
  let filterStore: ReturnType<typeof useFilters>
  const mockStore = createMockParentStore()
  const mockFormRef = createMockFormRef()

  beforeEach(() => {
    mockGetFieldFilterValues.mockResolvedValue({
      field: 'city',
      values: [],
    })
    mockedFactory.mockReturnValue({
      getFieldFilterValues: mockGetFieldFilterValues,
    } as any)

    const setup = withSetup(() =>
      useAdvancedFilters(mockStore, mockFormRef),
    )
    result = setup.result
    app = setup.app
    filterStore = useFilters()
  })

  afterEach(() => {
    app.unmount()
    vi.restoreAllMocks()
  })

  it('returns cached data when cache is valid', () => {
    const key = result.getCacheKey('city')
    filterStore.setFieldValueCacheEntry(key, {
      data: [{ label: 'NYC', value: 'nyc' }],
      timestamp: Date.now(),
      loading: false,
      offset: 0,
      hasMore: false,
      searchQuery: '',
      failed: false,
      retries: 0,
    })
    const options = result.getValueOptions('city', '', [])
    expect(options).toEqual([{ label: 'NYC', value: 'nyc' }])
  })

  it('triggers fetch when no cache entry exists', () => {
    result.getValueOptions('city', '', [])
    const key = result.getCacheKey('city')
    const cached = filterStore.getFieldValueCacheEntry(key)
    expect(cached?.loading).toBe(true)
  })

  it('triggers fetch when failed but retries not exhausted', () => {
    const key = result.getCacheKey('city')
    filterStore.setFieldValueCacheEntry(key, {
      data: [],
      timestamp: Date.now(),
      loading: false,
      offset: 0,
      hasMore: false,
      searchQuery: '',
      failed: true,
      retries: 2,
    })
    result.getValueOptions('city', '', [])
    const cached = filterStore.getFieldValueCacheEntry(key)
    expect(cached?.loading).toBe(true)
  })

  it('does NOT trigger fetch when retries exhausted', () => {
    const key = result.getCacheKey('city')
    filterStore.setFieldValueCacheEntry(key, {
      data: [],
      timestamp: Date.now(),
      loading: false,
      offset: 0,
      hasMore: false,
      searchQuery: '',
      failed: true,
      retries: MAX_FETCH_RETRIES,
    })
    result.getValueOptions('city', '', [])
    const cached = filterStore.getFieldValueCacheEntry(key)
    expect(cached?.loading).toBe(false)
  })

  it('preserves selected values missing from cache using stored options', () => {
    const key = result.getCacheKey('city')
    filterStore.setFieldValueCacheEntry(key, {
      data: [{ label: 'NYC', value: 'nyc' }],
      timestamp: Date.now(),
      loading: false,
      offset: 0,
      hasMore: false,
      searchQuery: '',
      failed: false,
      retries: 0,
    })
    filterStore.setSelectedFieldValueOptions('city', [
      { label: 'Boston', value: 'boston' },
    ])

    const options = result.getValueOptions('city', '', ['nyc', 'boston'])
    const values = options.map(o => o.value)
    expect(values).toContain('boston')
    expect(values).toContain('nyc')
  })
})

describe('useAdvancedFilters — syncFieldSelectedOptions', () => {
  let result: ReturnType<typeof useAdvancedFilters>
  let app: ReturnType<typeof createApp>
  let filterStore: ReturnType<typeof useFilters>
  const mockStore = createMockParentStore()
  const mockFormRef = createMockFormRef()

  beforeEach(() => {
    mockGetFieldFilterValues.mockResolvedValue({ field: 'city', values: [] })
    mockedFactory.mockReturnValue({ getFieldFilterValues: mockGetFieldFilterValues } as any)

    const setup = withSetup(() => useAdvancedFilters(mockStore, mockFormRef))
    result = setup.result
    app = setup.app
    filterStore = useFilters()
  })

  afterEach(() => {
    app.unmount()
    vi.restoreAllMocks()
  })

  it('syncs option objects to store', () => {
    const key = result.getCacheKey('city')
    filterStore.setFieldValueCacheEntry(key, {
      data: [
        { label: 'NYC', value: 'nyc' },
        { label: 'LA', value: 'la' },
      ],
      timestamp: Date.now(),
      loading: false,
      offset: 0,
      hasMore: false,
      searchQuery: '',
      failed: false,
      retries: 0,
    })

    result.syncFieldSelectedOptions('city', ['nyc'], '')
    const stored = filterStore.getSelectedFieldValueOptions('city')
    expect(stored).toHaveLength(1)
    expect(stored[0].value).toBe('nyc')
  })

  it('clears stored options when values are empty', () => {
    filterStore.setSelectedFieldValueOptions('city', [
      { label: 'NYC', value: 'nyc' },
    ])
    result.syncFieldSelectedOptions('city', [], '')
    const stored = filterStore.getSelectedFieldValueOptions('city')
    expect(stored).toHaveLength(0)
  })
})

describe('useAdvancedFilters — handleValueChange', () => {
  let result: ReturnType<typeof useAdvancedFilters>
  let app: ReturnType<typeof createApp>
  let filterStore: ReturnType<typeof useFilters>
  const mockStore = createMockParentStore()
  const mockFormRef = createMockFormRef()

  beforeEach(() => {
    mockGetFieldFilterValues.mockResolvedValue({ field: 'city', values: [] })
    mockedFactory.mockReturnValue({ getFieldFilterValues: mockGetFieldFilterValues } as any)

    const setup = withSetup(() => useAdvancedFilters(mockStore, mockFormRef))
    result = setup.result
    app = setup.app
    filterStore = useFilters()
  })

  afterEach(() => {
    app.unmount()
    vi.restoreAllMocks()
  })

  it('syncs selected options via handleValueChange', () => {
    const key = result.getCacheKey('city')
    filterStore.setFieldValueCacheEntry(key, {
      data: [{ label: 'NYC', value: 'nyc' }],
      timestamp: Date.now(),
      loading: false,
      offset: 0,
      hasMore: false,
      searchQuery: '',
      failed: false,
      retries: 0,
    })

    result.handleValueChange(
      { field: 'city', operator: FilterOperator.IN, value: ['nyc'] },
      ['nyc'],
    )
    const stored = filterStore.getSelectedFieldValueOptions('city')
    expect(stored).toHaveLength(1)
  })
})

// ─── Scroll, Search, Watcher (Task 6) ──────────────────────────────

describe('useAdvancedFilters — handleScroll', () => {
  let result: ReturnType<typeof useAdvancedFilters>
  let app: ReturnType<typeof createApp>
  let filterStore: ReturnType<typeof useFilters>
  const mockStore = createMockParentStore()
  const mockFormRef = createMockFormRef()

  beforeEach(() => {
    mockGetFieldFilterValues.mockResolvedValue({ field: 'pageId', values: [] })
    mockedFactory.mockReturnValue({ getFieldFilterValues: mockGetFieldFilterValues } as any)

    const setup = withSetup(() => useAdvancedFilters(mockStore, mockFormRef))
    result = setup.result
    app = setup.app
    filterStore = useFilters()
  })

  afterEach(() => {
    app.unmount()
    vi.restoreAllMocks()
  })

  it('no-ops when field lacks infiniteScroll', async () => {
    mockGetFieldFilterValues.mockClear()
    await result.handleScroll('city')
    expect(mockGetFieldFilterValues).not.toHaveBeenCalled()
  })

  it('no-ops when cache entry is loading', async () => {
    const key = result.getCacheKey('pageId')
    filterStore.setFieldValueCacheEntry(key, {
      data: [],
      timestamp: Date.now(),
      loading: true,
      offset: 0,
      hasMore: true,
      searchQuery: '',
    })
    mockGetFieldFilterValues.mockClear()
    await result.handleScroll('pageId')
    expect(mockGetFieldFilterValues).not.toHaveBeenCalled()
  })

  it('no-ops when hasMore is false', async () => {
    const key = result.getCacheKey('pageId')
    filterStore.setFieldValueCacheEntry(key, {
      data: [],
      timestamp: Date.now(),
      loading: false,
      offset: 0,
      hasMore: false,
      searchQuery: '',
      failed: false,
      retries: 0,
    })
    mockGetFieldFilterValues.mockClear()
    await result.handleScroll('pageId')
    expect(mockGetFieldFilterValues).not.toHaveBeenCalled()
  })

  it('fetches next page when conditions are met', async () => {
    const key = result.getCacheKey('pageId')
    filterStore.setFieldValueCacheEntry(key, {
      data: [{ label: 'P1', value: 'p1' }],
      timestamp: Date.now(),
      loading: false,
      offset: 1,
      hasMore: true,
      searchQuery: '',
      failed: false,
      retries: 0,
    })

    mockGetFieldFilterValues.mockResolvedValue({
      field: 'pageId',
      values: [{ value: 'p2', label: 'P2' }],
    })

    await result.handleScroll('pageId')
    expect(mockGetFieldFilterValues).toHaveBeenCalledWith(
      expect.objectContaining({ offset: 1, field: 'pageId' }),
    )
  })
})

describe('useAdvancedFilters — handleSearch', () => {
  let result: ReturnType<typeof useAdvancedFilters>
  let app: ReturnType<typeof createApp>
  let filterStore: ReturnType<typeof useFilters>
  const mockStore = createMockParentStore()
  const mockFormRef = createMockFormRef()

  beforeEach(() => {
    mockGetFieldFilterValues.mockResolvedValue({ field: 'pageId', values: [] })
    mockedFactory.mockReturnValue({ getFieldFilterValues: mockGetFieldFilterValues } as any)

    const setup = withSetup(() => useAdvancedFilters(mockStore, mockFormRef))
    result = setup.result
    app = setup.app
    filterStore = useFilters()
  })

  afterEach(() => {
    app.unmount()
    vi.restoreAllMocks()
  })

  it('no-ops when field is not searchable', async () => {
    mockGetFieldFilterValues.mockClear()
    await result.handleSearch('city', 'test')
    expect(mockGetFieldFilterValues).not.toHaveBeenCalled()
  })

  it('fetches with search query for searchable field', async () => {
    await result.handleSearch('pageId', 'my-search')
    expect(mockGetFieldFilterValues).toHaveBeenCalledWith(
      expect.objectContaining({ search: 'my-search', field: 'pageId' }),
    )
  })

  it('updates fieldSearchQueries map', async () => {
    await result.handleSearch('pageId', 'query')
    expect(result.fieldSearchQueries.value.get('pageId')).toBe('query')
  })
})

describe('useAdvancedFilters — watcher', () => {
  let result: ReturnType<typeof useAdvancedFilters>
  let app: ReturnType<typeof createApp>
  let filterStore: ReturnType<typeof useFilters>
  const mockStore = createMockParentStore()
  const mockFormRef = createMockFormRef()

  beforeEach(() => {
    mockGetFieldFilterValues.mockResolvedValue({ field: 'city', values: [] })
    mockedFactory.mockReturnValue({ getFieldFilterValues: mockGetFieldFilterValues } as any)

    const setup = withSetup(() => useAdvancedFilters(mockStore, mockFormRef))
    result = setup.result
    app = setup.app
    filterStore = useFilters()
  })

  afterEach(() => {
    app.unmount()
    vi.restoreAllMocks()
  })

  it('clears field value cache when entityId changes', async () => {
    const key = result.getCacheKey('city')
    filterStore.setFieldValueCacheEntry(key, {
      data: [{ label: 'X', value: 'x' }],
      timestamp: Date.now(),
      loading: false,
      offset: 0,
      hasMore: false,
      searchQuery: '',
    })

    filterStore.entityId = 'new-entity'
    await nextTick()
    await nextTick()

    expect(filterStore.getFieldValueCacheEntry(key)).toBeUndefined()
  })

  it('clears selected options only when type changes', async () => {
    filterStore.setSelectedFieldValueOptions('city', [
      { label: 'X', value: 'x' },
    ])

    filterStore.entityId = 'new-entity'
    await nextTick()
    await nextTick()
    expect(filterStore.getSelectedFieldValueOptions('city')).toHaveLength(1)

    filterStore.type = 'website' as any
    await nextTick()
    await nextTick()
    expect(filterStore.getSelectedFieldValueOptions('city')).toHaveLength(0)
  })
})

// ─── Filter CRUD (Task 7) ───────────────────────────────────────────

describe('useAdvancedFilters — filter CRUD', () => {
  let result: ReturnType<typeof useAdvancedFilters>
  let app: ReturnType<typeof createApp>
  const mockStore = createMockParentStore()
  const mockFormRef = createMockFormRef()

  beforeEach(() => {
    const setup = withSetup(() => useAdvancedFilters(mockStore, mockFormRef))
    result = setup.result
    app = setup.app
  })

  afterEach(() => {
    app.unmount()
    vi.restoreAllMocks()
  })

  describe('createEmptyFilter', () => {
    it('returns correct default shape', () => {
      expect(result.createEmptyFilter()).toEqual({
        field: 'city',
        operator: FilterOperator.IN,
        value: undefined,
      })
    })
  })

  describe('addFilterGroup', () => {
    it('adds a group with one empty condition', () => {
      expect(result.localFilters.value.filters).toHaveLength(0)
      result.addFilterGroup()
      expect(result.localFilters.value.filters).toHaveLength(1)
      expect(result.localFilters.value.filters[0].group).toBe(FilterGroupType.AND)
      expect(result.localFilters.value.filters[0].filters).toHaveLength(1)
    })

    it('no-ops when at MAX_FILTER_GROUPS', () => {
      for (let i = 0; i < 5; i++) result.addFilterGroup()
      expect(result.localFilters.value.filters).toHaveLength(5)
      result.addFilterGroup()
      expect(result.localFilters.value.filters).toHaveLength(5)
    })
  })

  describe('addNestedFilter', () => {
    it('adds condition to the correct group', () => {
      result.addFilterGroup()
      result.addFilterGroup()
      result.addNestedFilter(1)
      expect(result.localFilters.value.filters[1].filters).toHaveLength(2)
      expect(result.localFilters.value.filters[0].filters).toHaveLength(1)
    })

    it('no-ops at MAX_NESTED_FILTERS', () => {
      result.addFilterGroup()
      for (let i = 0; i < 4; i++) result.addNestedFilter(0)
      expect(result.localFilters.value.filters[0].filters).toHaveLength(5)
      result.addNestedFilter(0)
      expect(result.localFilters.value.filters[0].filters).toHaveLength(5)
    })

    it('no-ops for invalid index', () => {
      result.addNestedFilter(99)
      expect(result.localFilters.value.filters).toHaveLength(0)
    })
  })

  describe('removeFilter', () => {
    it('removes condition at correct index', () => {
      result.addFilterGroup()
      result.addNestedFilter(0)
      result.removeFilter(0, 0)
      expect(result.localFilters.value.filters[0].filters).toHaveLength(1)
    })

    it('removes entire group when last condition removed', () => {
      result.addFilterGroup()
      result.removeFilter(0, 0)
      expect(result.localFilters.value.filters).toHaveLength(0)
    })

    it('no-ops for invalid group index', () => {
      result.addFilterGroup()
      result.removeFilter(99, 0)
      expect(result.localFilters.value.filters).toHaveLength(1)
    })
  })

  describe('toggleFilterGroupType', () => {
    it('sets group type on the correct filter group', () => {
      result.addFilterGroup()
      expect(result.localFilters.value.filters[0].group).toBe(FilterGroupType.AND)
      result.toggleFilterGroupType(0, FilterGroupType.OR)
      expect(result.localFilters.value.filters[0].group).toBe(FilterGroupType.OR)
    })

    it('no-ops for invalid index', () => {
      result.toggleFilterGroupType(99, FilterGroupType.OR)
    })
  })

  describe('toggleTopGroupType', () => {
    it('sets top-level group type', () => {
      expect(result.localFilters.value.group).toBe(FilterGroupType.OR)
      result.toggleTopGroupType(FilterGroupType.AND)
      expect(result.localFilters.value.group).toBe(FilterGroupType.AND)
    })
  })

  describe('handleFieldChange', () => {
    it('resets value to [] for IN operator', () => {
      const condition = { field: 'city' as const, operator: FilterOperator.IN, value: ['old'] }
      result.handleFieldChange(condition)
      expect(condition.value).toEqual([])
    })

    it('resets value to [] for NOT_IN operator', () => {
      const condition = { field: 'city' as const, operator: FilterOperator.NOT_IN, value: ['old'] }
      result.handleFieldChange(condition)
      expect(condition.value).toEqual([])
    })
  })
})

// ─── Drawer Lifecycle (Task 8) ──────────────────────────────────────

describe('useAdvancedFilters — drawer lifecycle', () => {
  let result: ReturnType<typeof useAdvancedFilters>
  let app: ReturnType<typeof createApp>
  let filterStore: ReturnType<typeof useFilters>
  const mockStore = createMockParentStore()
  let mockFormRef: ReturnType<typeof createMockFormRef>

  beforeEach(() => {
    mockFormRef = createMockFormRef()
    mockGetFieldFilterValues.mockResolvedValue({ field: 'city', values: [] })
    mockedFactory.mockReturnValue({ getFieldFilterValues: mockGetFieldFilterValues } as any)

    const setup = withSetup(() => useAdvancedFilters(mockStore, mockFormRef))
    result = setup.result
    app = setup.app
    filterStore = useFilters()
  })

  afterEach(() => {
    app.unmount()
    vi.restoreAllMocks()
  })

  describe('initializeFilters', () => {
    it('deep clones from store when advancedFilters exist', () => {
      filterStore.advancedFilters = {
        group: FilterGroupType.AND,
        filters: [
          {
            group: FilterGroupType.OR,
            filters: [{ field: 'city', operator: FilterOperator.IN, value: ['nyc'] }],
          },
        ],
      }
      result.initializeFilters()
      expect(result.localFilters.value.group).toBe(FilterGroupType.AND)
      expect(result.localFilters.value.filters[0].filters[0].value).toEqual(['nyc'])

      result.localFilters.value.filters[0].filters[0].value!.push('la')
      expect(filterStore.advancedFilters.filters[0].filters[0].value).toEqual(['nyc'])
    })

    it('creates empty structure when store has no filters', () => {
      filterStore.advancedFilters = { group: FilterGroupType.OR, filters: [] }
      result.initializeFilters()
      expect(result.localFilters.value).toEqual({
        group: FilterGroupType.OR,
        filters: [],
      })
    })
  })

  describe('handleOpen', () => {
    it('sets showAdvancedFilters to true', () => {
      expect(result.showAdvancedFilters.value).toBe(false)
      result.handleOpen()
      expect(result.showAdvancedFilters.value).toBe(true)
    })

    it('initializes filters from store', () => {
      filterStore.advancedFilters = {
        group: FilterGroupType.AND,
        filters: [
          {
            group: FilterGroupType.OR,
            filters: [{ field: 'city', operator: FilterOperator.IN, value: ['nyc'] }],
          },
        ],
      }
      result.handleOpen()
      expect(result.localFilters.value.group).toBe(FilterGroupType.AND)
    })

    it('calls restoreValidation on formRef after nextTick', async () => {
      result.handleOpen()
      await nextTick()
      expect(mockFormRef.value.restoreValidation).toHaveBeenCalled()
    })
  })

  describe('handleClose', () => {
    it('sets showAdvancedFilters to false', () => {
      result.showAdvancedFilters.value = true
      result.handleClose()
      expect(result.showAdvancedFilters.value).toBe(false)
    })
  })

  describe('handleClear', () => {
    it('resets localFilters to empty', () => {
      result.addFilterGroup()
      expect(result.localFilters.value.filters.length).toBeGreaterThan(0)
      result.handleClear()
      expect(result.localFilters.value).toEqual({
        group: FilterGroupType.OR,
        filters: [],
      })
    })

    it('calls restoreValidation on formRef', () => {
      result.handleClear()
      expect(mockFormRef.value.restoreValidation).toHaveBeenCalled()
    })
  })

  describe('handleApply', () => {
    it('validates, sets store, and closes drawer on success', async () => {
      result.addFilterGroup()
      result.showAdvancedFilters.value = true

      await result.handleApply()

      expect(mockFormRef.value.validate).toHaveBeenCalled()
      expect(filterStore.advancedFilters.filters).toHaveLength(1)
      expect(result.showAdvancedFilters.value).toBe(false)
    })

    it('does not set store or close when validation fails', async () => {
      mockFormRef.value.validate.mockRejectedValue(new Error('validation'))
      result.showAdvancedFilters.value = true

      await result.handleApply()

      expect(result.showAdvancedFilters.value).toBe(true)
      expect(filterStore.advancedFilters.filters).toHaveLength(0)
    })

    it('does nothing when formRef is null', async () => {
      app.unmount()
      const nullFormRef = { value: null }
      const setup = withSetup(() => useAdvancedFilters(mockStore, nullFormRef))
      result = setup.result
      app = setup.app

      await result.handleApply()
    })
  })
})

// ─── Computed Properties (Task 9) ───────────────────────────────────

describe('useAdvancedFilters — computed properties', () => {
  let result: ReturnType<typeof useAdvancedFilters>
  let app: ReturnType<typeof createApp>
  let filterStore: ReturnType<typeof useFilters>
  const mockStore = createMockParentStore()
  const mockFormRef = createMockFormRef()

  beforeEach(() => {
    const setup = withSetup(() => useAdvancedFilters(mockStore, mockFormRef))
    result = setup.result
    app = setup.app
    filterStore = useFilters()
  })

  afterEach(() => {
    app.unmount()
    vi.restoreAllMocks()
  })

  describe('fieldOptions', () => {
    it('maps filterFields to SelectOption with translated labels', () => {
      const options = result.fieldOptions.value
      expect(options.length).toBe(filterStore.filterFields.length)
      expect(options[0]).toEqual({
        label: 'filters.fields.city',
        value: 'city',
      })
    })
  })

  describe('operatorOptions', () => {
    it('returns IN and NOT_IN with translated labels', () => {
      const options = result.operatorOptions.value
      expect(options).toHaveLength(2)
      expect(options[0]).toEqual({
        label: 'filters.operators.is',
        value: FilterOperator.IN,
      })
      expect(options[1]).toEqual({
        label: 'filters.operators.isNot',
        value: FilterOperator.NOT_IN,
      })
    })
  })

  describe('conditionOptions', () => {
    it('returns AND and OR with translated labels', () => {
      const options = result.conditionOptions.value
      expect(options).toHaveLength(2)
      expect(options[0]).toEqual({
        value: FilterGroupType.AND,
        label: 'filters.and',
      })
      expect(options[1]).toEqual({
        value: FilterGroupType.OR,
        label: 'filters.or',
      })
    })
  })

  describe('formRules', () => {
    it('returns empty rules when no filter groups', () => {
      expect(result.formRules.value).toEqual({})
    })

    it('generates rules for each condition in each group', () => {
      result.addFilterGroup()
      result.addNestedFilter(0)

      const rules = result.formRules.value
      expect(rules['filters[0].filters[0].field']).toBeDefined()
      expect(rules['filters[0].filters[0].field'].required).toBe(true)
      expect(rules['filters[0].filters[0].operator']).toBeDefined()
      expect(rules['filters[0].filters[0].value']).toBeDefined()
      expect(rules['filters[0].filters[0].value'].type).toBe('array')
      expect(rules['filters[0].filters[1].field']).toBeDefined()
    })
  })

  describe('canAddMoreGroups', () => {
    it('true when below MAX_FILTER_GROUPS', () => {
      expect(result.canAddMoreGroups.value).toBe(true)
    })

    it('false when at MAX_FILTER_GROUPS', () => {
      for (let i = 0; i < 5; i++) result.addFilterGroup()
      expect(result.canAddMoreGroups.value).toBe(false)
    })
  })

  describe('canAddNestedFilter', () => {
    it('returns false for invalid index', () => {
      expect(result.canAddNestedFilter(0)).toBe(false)
    })

    it('returns true when below MAX_NESTED_FILTERS', () => {
      result.addFilterGroup()
      expect(result.canAddNestedFilter(0)).toBe(true)
    })

    it('returns false when at MAX_NESTED_FILTERS', () => {
      result.addFilterGroup()
      for (let i = 0; i < 4; i++) result.addNestedFilter(0)
      expect(result.canAddNestedFilter(0)).toBe(false)
    })
  })

  describe('advancedFiltersApplied', () => {
    it('false when store has no filter groups', () => {
      expect(result.advancedFiltersApplied.value).toBe(false)
    })

    it('true when store has filter groups', () => {
      filterStore.advancedFilters = {
        group: FilterGroupType.OR,
        filters: [
          {
            group: FilterGroupType.AND,
            filters: [{ field: 'city', operator: FilterOperator.IN, value: ['x'] }],
          },
        ],
      }
      expect(result.advancedFiltersApplied.value).toBe(true)
    })
  })
})

// ─── optionRenderer (Task 12) ───────────────────────────────────────

describe('useAdvancedFilters — optionRenderer', () => {
  let result: ReturnType<typeof useAdvancedFilters>
  let app: ReturnType<typeof createApp>
  const mockStore = createMockParentStore()
  const mockFormRef = createMockFormRef()

  beforeEach(() => {
    const setup = withSetup(() => useAdvancedFilters(mockStore, mockFormRef))
    result = setup.result
    app = setup.app
  })

  afterEach(() => {
    app.unmount()
    vi.restoreAllMocks()
  })

  it('delegates to option.renderOption when present', () => {
    const renderFn = vi.fn((val: string) => `rendered-${val}`)
    const output = result.optionRenderer({
      label: 'NYC',
      value: 'nyc',
      renderOption: renderFn,
    })
    expect(renderFn).toHaveBeenCalledWith('nyc')
    expect(output).toBe('rendered-nyc')
  })

  it('returns HLEllipsis VNode when renderOption is absent', () => {
    const vnode = result.optionRenderer({
      label: 'NYC',
      value: 'nyc',
    })
    expect(vnode).toBeDefined()
    expect(vnode.props).toMatchObject({
      id: 'filter-option-ellipsis-nyc',
      tooltipProps: { width: 260 },
    })
  })

  it('uses empty string when label is nullish', () => {
    const vnode = result.optionRenderer({
      label: undefined as any,
      value: 'x',
    })
    expect(vnode).toBeDefined()
  })
})

// ─── labelTransform / renderLabel flow (Task 13) ────────────────────

describe('useAdvancedFilters — labelTransform + renderLabel in fetchFieldFilterValues', () => {
  let result: ReturnType<typeof useAdvancedFilters>
  let app: ReturnType<typeof createApp>
  let filterStore: ReturnType<typeof useFilters>
  const mockStore = createMockParentStore()
  const mockFormRef = createMockFormRef()

  beforeEach(() => {
    mockGetFieldFilterValues.mockResolvedValue({
      field: 'country',
      values: [{ value: 'US' }, { value: 'BR' }],
    })
    mockedFactory.mockReturnValue({
      getFieldFilterValues: mockGetFieldFilterValues,
    } as any)

    const setup = withSetup(() => useAdvancedFilters(mockStore, mockFormRef))
    result = setup.result
    app = setup.app
    filterStore = useFilters()
  })

  afterEach(() => {
    app.unmount()
    vi.restoreAllMocks()
  })

  it('applies labelTransform when field has label function', async () => {
    const labelFn = (v: string) => `Country: ${v}`
    filterStore.filterFields = [
      { field: 'country', labelKey: 'filters.fields.country', label: labelFn },
    ] as any

    const data = await result.fetchFieldFilterValues('country')
    expect(data[0]).toMatchObject({ label: 'Country: US', value: 'US' })
    expect(data[1]).toMatchObject({ label: 'Country: BR', value: 'BR' })
  })

  it('attaches renderLabel as renderOption on fetched options', async () => {
    const renderFn = vi.fn((v: string) => `icon-${v}`)
    filterStore.filterFields = [
      { field: 'country', labelKey: 'filters.fields.country', renderLabel: renderFn },
    ] as any

    const data = await result.fetchFieldFilterValues('country')
    expect((data[0] as any).renderOption).toBe(renderFn)
    expect((data[1] as any).renderOption).toBe(renderFn)
  })

  it('uses item.value as label when no labelTransform and no item.label', async () => {
    filterStore.filterFields = [
      { field: 'country', labelKey: 'filters.fields.country' },
    ] as any

    const data = await result.fetchFieldFilterValues('country')
    expect(data[0]).toMatchObject({ label: 'US', value: 'US' })
  })

  it('prefers item.label over item.value when no labelTransform', async () => {
    mockGetFieldFilterValues.mockResolvedValue({
      field: 'country',
      values: [{ value: 'US', label: 'United States' }],
    })

    filterStore.filterFields = [
      { field: 'country', labelKey: 'filters.fields.country' },
    ] as any

    const data = await result.fetchFieldFilterValues('country')
    expect(data[0]).toMatchObject({ label: 'United States', value: 'US' })
  })
})

describe('useAdvancedFilters — renderLabel preservation in getValueOptions', () => {
  let result: ReturnType<typeof useAdvancedFilters>
  let app: ReturnType<typeof createApp>
  let filterStore: ReturnType<typeof useFilters>
  const mockStore = createMockParentStore()
  const mockFormRef = createMockFormRef()

  beforeEach(() => {
    mockGetFieldFilterValues.mockResolvedValue({ field: 'country', values: [] })
    mockedFactory.mockReturnValue({
      getFieldFilterValues: mockGetFieldFilterValues,
    } as any)

    const setup = withSetup(() => useAdvancedFilters(mockStore, mockFormRef))
    result = setup.result
    app = setup.app
    filterStore = useFilters()
  })

  afterEach(() => {
    app.unmount()
    vi.restoreAllMocks()
  })

  it('preserves renderOption from stored selected options for missing values', () => {
    const renderFn = vi.fn()
    const key = result.getCacheKey('country')
    filterStore.setFieldValueCacheEntry(key, {
      data: [{ label: 'US', value: 'US' }],
      timestamp: Date.now(),
      loading: false,
      offset: 0,
      hasMore: false,
      searchQuery: '',
      failed: false,
      retries: 0,
    })
    filterStore.setSelectedFieldValueOptions('country', [
      { label: 'Brazil', value: 'BR', renderOption: renderFn },
    ] as any)

    filterStore.filterFields = [
      { field: 'country', labelKey: 'filters.fields.country' },
    ] as any

    const options = result.getValueOptions('country', '', ['US', 'BR'])
    const brOption = options.find(o => o.value === 'BR')
    expect(brOption).toBeDefined()
    expect((brOption as any).renderOption).toBe(renderFn)
  })

  it('falls back to field renderLabel when stored option has no renderOption', () => {
    const renderLabelFn = vi.fn()
    const key = result.getCacheKey('country')
    filterStore.setFieldValueCacheEntry(key, {
      data: [{ label: 'US', value: 'US' }],
      timestamp: Date.now(),
      loading: false,
      offset: 0,
      hasMore: false,
      searchQuery: '',
      failed: false,
      retries: 0,
    })
    filterStore.setSelectedFieldValueOptions('country', [
      { label: 'Brazil', value: 'BR' },
    ])

    filterStore.filterFields = [
      { field: 'country', labelKey: 'filters.fields.country', renderLabel: renderLabelFn },
    ] as any

    const options = result.getValueOptions('country', '', ['US', 'BR'])
    const brOption = options.find(o => o.value === 'BR')
    expect(brOption).toBeDefined()
    expect((brOption as any).renderOption).toBe(renderLabelFn)
  })
})
