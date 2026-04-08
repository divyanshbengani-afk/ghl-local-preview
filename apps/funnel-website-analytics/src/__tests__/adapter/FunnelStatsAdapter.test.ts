import { createTestingPinia } from '@pinia/testing'
import { createApp } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { FunnelStatsAdapter } from '@/adapter/FunnelStatsAdapter'
import { useFilters } from '@/store'
import { AdvancedFilters, FilterGroupType, FilterOperator } from '@/types'
import { MOCK_PINIA_STATE } from '../helpers/setup'

vi.mock('@/plugin/vue-i18n', () => ({
  useVueI18n: () => (key: string) => key,
}))

vi.mock('vue-router', () => ({
  useRouter: () => ({
    currentRoute: { value: { query: {} } },
  }),
}))

const { mockStatsServices } = vi.hoisted(() => {
  const mockServiceResponse = { data: { totalCount: 42 } }
  return {
    mockStatsServices: {
      getCount: vi.fn().mockResolvedValue(mockServiceResponse),
      getCountStatsGraph: vi.fn().mockResolvedValue(mockServiceResponse),
      getEntityCount: vi.fn().mockResolvedValue(mockServiceResponse),
      getTopUserData: vi.fn().mockResolvedValue(mockServiceResponse),
      getVideoStats: vi.fn().mockResolvedValue({ data: { data: [] } }),
      getWebinarSessionStats: vi.fn().mockResolvedValue(mockServiceResponse),
      getFieldFilterValues: vi.fn().mockResolvedValue({ data: { field: 'city', values: [] } }),
    },
  }
})

vi.mock('@/service/StatsServices', () => ({
  StatsServices: mockStatsServices,
}))

const SAMPLE_FILTERS = {
  group: FilterGroupType.OR,
  filters: [
    {
      group: FilterGroupType.AND,
      filters: [
        { field: 'city' as const, operator: FilterOperator.IN, value: ['NYC'] },
        { field: 'browser' as const, operator: FilterOperator.IN, value: ['Chrome'] },
      ],
    },
  ],
}

const VIDEO_MIXED_FILTERS = {
  group: FilterGroupType.OR,
  filters: [
    {
      group: FilterGroupType.AND,
      filters: [
        { field: 'pageId' as const, operator: FilterOperator.IN, value: ['p1'] },
        { field: 'deviceType' as const, operator: FilterOperator.IN, value: ['mobile'] },
        { field: 'city' as const, operator: FilterOperator.IN, value: ['NYC'] },
        { field: 'browser' as const, operator: FilterOperator.IN, value: ['Chrome'] },
      ],
    },
  ],
}

const BASE_PARAMS = {
  locationId: 'loc-1',
  fromDate: '2026-01-01',
  toDate: '2026-01-14',
  eventType: 'page_view' as const,
  entityId: 'entity-1',
  type: 'funnel' as const,
}

function withAdapter(
  advancedFilters: AdvancedFilters = SAMPLE_FILTERS,
): { adapter: FunnelStatsAdapter; app: ReturnType<typeof createApp>; filterStore: ReturnType<typeof useFilters> } {
  let adapter!: FunnelStatsAdapter
  let filterStore!: ReturnType<typeof useFilters>

  const app = createApp({
    setup() {
      filterStore = useFilters()
      filterStore.advancedFilters = advancedFilters as any
      adapter = new FunnelStatsAdapter()
      return () => {}
    },
  })

  app.use(
    createTestingPinia({
      initialState: MOCK_PINIA_STATE,
      stubActions: false,
    }),
  )

  app.mount(document.createElement('div'))

  filterStore.advancedFilters = advancedFilters as any

  return { adapter, app, filterStore }
}

// ─── appendFilters — standard (non-video) methods ───────────────────

describe('FunnelStatsAdapter — appendFilters passes advancedFilters', () => {
  let adapter: FunnelStatsAdapter
  let app: ReturnType<typeof createApp>

  beforeEach(() => {
    vi.clearAllMocks()
    const setup = withAdapter()
    adapter = setup.adapter
    app = setup.app
  })

  afterEach(() => {
    app.unmount()
  })

  it('getCount passes advancedFilters as JSON string to service', async () => {
    await adapter.getCount(BASE_PARAMS)

    expect(mockStatsServices.getCount).toHaveBeenCalledWith(
      expect.objectContaining({
        advancedFilters: JSON.stringify(SAMPLE_FILTERS),
      }),
    )
  })

  it('getCount maps entityId to funnelId', async () => {
    await adapter.getCount(BASE_PARAMS)

    expect(mockStatsServices.getCount).toHaveBeenCalledWith(
      expect.objectContaining({ funnelId: 'entity-1' }),
    )
    expect(mockStatsServices.getCount).toHaveBeenCalledWith(
      expect.not.objectContaining({ entityId: expect.anything() }),
    )
  })

  it('getCountStatsGraph passes advancedFilters as JSON string to service', async () => {
    await adapter.getCountStatsGraph({ ...BASE_PARAMS, unique: true })

    expect(mockStatsServices.getCountStatsGraph).toHaveBeenCalledWith(
      expect.objectContaining({
        advancedFilters: JSON.stringify(SAMPLE_FILTERS),
      }),
    )
  })

  it('getEachEntityCount passes advancedFilters as JSON string to service', async () => {
    await adapter.getEachEntityCount(BASE_PARAMS)

    expect(mockStatsServices.getEntityCount).toHaveBeenCalledWith(
      expect.objectContaining({
        advancedFilters: JSON.stringify(SAMPLE_FILTERS),
      }),
    )
  })

  it('getTopUserData passes advancedFilters as JSON string to service', async () => {
    await adapter.getTopUserData(BASE_PARAMS)

    expect(mockStatsServices.getTopUserData).toHaveBeenCalledWith(
      expect.objectContaining({
        advancedFilters: JSON.stringify(SAMPLE_FILTERS),
      }),
    )
  })

  it('getWebinarSessionStats passes advancedFilters as JSON string to service', async () => {
    await adapter.getWebinarSessionStats({ ...BASE_PARAMS, sessionBreakdown: true })

    expect(mockStatsServices.getWebinarSessionStats).toHaveBeenCalledWith(
      expect.objectContaining({
        advancedFilters: JSON.stringify(SAMPLE_FILTERS),
        sessionBreakdown: true,
      }),
    )
  })

  it('getFieldFilterValues does NOT append advancedFilters', async () => {
    await adapter.getFieldFilterValues({
      locationId: 'loc-1',
      fromDate: '2026-01-01',
      toDate: '2026-01-14',
      entityId: 'entity-1',
      type: 'funnel',
      field: 'city',
    })

    expect(mockStatsServices.getFieldFilterValues).toHaveBeenCalledWith(
      expect.not.objectContaining({ advancedFilters: expect.anything() }),
    )
  })
})

// ─── appendFilters — empty filters ──────────────────────────────────

describe('FunnelStatsAdapter — appendFilters with no filter groups', () => {
  let adapter: FunnelStatsAdapter
  let app: ReturnType<typeof createApp>

  beforeEach(() => {
    vi.clearAllMocks()
    const setup = withAdapter({ group: FilterGroupType.OR, filters: [] })
    adapter = setup.adapter
    app = setup.app
  })

  afterEach(() => {
    app.unmount()
  })

  it('getCount does NOT attach advancedFilters when filters array is empty', async () => {
    await adapter.getCount(BASE_PARAMS)

    expect(mockStatsServices.getCount).toHaveBeenCalledWith(
      expect.not.objectContaining({ advancedFilters: expect.anything() }),
    )
  })

  it('getVideoStats does NOT attach advancedFilters when filters array is empty', async () => {
    await adapter.getVideoStats({
      ...BASE_PARAMS,
      eventType: 'video' as any,
      includeGraphData: true,
    })

    expect(mockStatsServices.getVideoStats).toHaveBeenCalledWith(
      expect.not.objectContaining({ advancedFilters: expect.anything() }),
    )
  })
})

// ─── appendFilters — video eventType filtering ──────────────────────

describe('FunnelStatsAdapter — appendFilters video filter logic', () => {
  let adapter: FunnelStatsAdapter
  let app: ReturnType<typeof createApp>

  beforeEach(() => {
    vi.clearAllMocks()
    const setup = withAdapter(VIDEO_MIXED_FILTERS)
    adapter = setup.adapter
    app = setup.app
  })

  afterEach(() => {
    app.unmount()
  })

  it('getVideoStats strips non-video conditions (city, browser)', async () => {
    await adapter.getVideoStats({
      ...BASE_PARAMS,
      eventType: 'video' as any,
      includeGraphData: true,
    })

    const call = mockStatsServices.getVideoStats.mock.calls[0][0]
    const parsed = JSON.parse(call.advancedFilters)

    expect(parsed.filters).toHaveLength(1)
    const conditions = parsed.filters[0].filters
    expect(conditions).toHaveLength(2)

    const fields = conditions.map((c: any) => c.field)
    expect(fields).not.toContain('city')
    expect(fields).not.toContain('browser')
  })

  it('getVideoStats renames deviceType to device', async () => {
    await adapter.getVideoStats({
      ...BASE_PARAMS,
      eventType: 'video' as any,
      includeGraphData: true,
    })

    const call = mockStatsServices.getVideoStats.mock.calls[0][0]
    const parsed = JSON.parse(call.advancedFilters)
    const conditions = parsed.filters[0].filters
    const deviceCondition = conditions.find((c: any) => c.value[0] === 'mobile')
    expect(deviceCondition.field).toBe('device')
  })

  it('getVideoStats keeps pageId condition unchanged', async () => {
    await adapter.getVideoStats({
      ...BASE_PARAMS,
      eventType: 'video' as any,
      includeGraphData: true,
    })

    const call = mockStatsServices.getVideoStats.mock.calls[0][0]
    const parsed = JSON.parse(call.advancedFilters)
    const conditions = parsed.filters[0].filters
    const pageCondition = conditions.find((c: any) => c.field === 'pageId')
    expect(pageCondition).toBeDefined()
    expect(pageCondition.value).toEqual(['p1'])
  })

  it('getVideoStats removes entire group when no video-eligible conditions remain', async () => {
    app.unmount()
    const noVideoFilters = {
      group: FilterGroupType.OR,
      filters: [
        {
          group: FilterGroupType.AND,
          filters: [
            { field: 'city' as const, operator: FilterOperator.IN, value: ['NYC'] },
            { field: 'browser' as const, operator: FilterOperator.IN, value: ['Chrome'] },
          ],
        },
      ],
    }
    const setup = withAdapter(noVideoFilters)
    adapter = setup.adapter
    app = setup.app

    await adapter.getVideoStats({
      ...BASE_PARAMS,
      eventType: 'video' as any,
      includeGraphData: true,
    })

    expect(mockStatsServices.getVideoStats).toHaveBeenCalledWith(
      expect.not.objectContaining({ advancedFilters: expect.anything() }),
    )
  })

  it('non-video methods pass ALL conditions unmodified even when video-ineligible fields present', async () => {
    await adapter.getCount(BASE_PARAMS)

    const call = mockStatsServices.getCount.mock.calls[0][0]
    const parsed = JSON.parse(call.advancedFilters)
    const conditions = parsed.filters[0].filters
    expect(conditions).toHaveLength(4)

    const fields = conditions.map((c: any) => c.field)
    expect(fields).toContain('city')
    expect(fields).toContain('browser')
    expect(fields).toContain('pageId')
    expect(fields).toContain('deviceType')
  })
})

// ─── appendFilters — deep clone isolation ───────────────────────────

describe('FunnelStatsAdapter — appendFilters does not mutate store', () => {
  it('video filtering does not mutate the original store filters', async () => {
    vi.clearAllMocks()
    const setup = withAdapter(VIDEO_MIXED_FILTERS)
    const { adapter, app, filterStore } = setup

    await adapter.getVideoStats({
      ...BASE_PARAMS,
      eventType: 'video' as any,
      includeGraphData: true,
    })

    expect(filterStore.advancedFilters.filters[0].filters).toHaveLength(4)
    expect(filterStore.advancedFilters.filters[0].filters[0].field).toBe('pageId')
    expect(filterStore.advancedFilters.filters[0].filters[2].field).toBe('city')

    app.unmount()
  })
})
