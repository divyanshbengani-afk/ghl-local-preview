import { shallowMount } from '@vue/test-utils'
import { computed, ref } from 'vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import AdvancedFilters from '@/components/AdvancedFilters.vue'
import { FilterGroupType, FilterOperator } from '@/types'
import { createTestingPinia } from '@pinia/testing'
import { MOCK_PINIA_STATE } from '../helpers/setup'

vi.mock('@/plugin/vue-i18n', () => ({
  useVueI18n: () => (key: string) => key,
}))

vi.mock('vue-router', () => ({
  useRouter: () => ({
    currentRoute: { value: { query: {} } },
  }),
}))

const createMockComposableReturn = (overrides: Record<string, any> = {}) => ({
  t: (key: string) => key,
  filterStore: { filterFields: [] },
  showAdvancedFilters: ref(false),
  localFilters: ref({ group: FilterGroupType.OR, filters: [] }),
  fieldSearchQueries: ref(new Map()),
  fieldOptions: computed(() => []),
  operatorOptions: computed(() => [
    { label: 'is', value: FilterOperator.IN },
    { label: 'is not', value: FilterOperator.NOT_IN },
  ]),
  conditionOptions: computed(() => [
    { value: FilterGroupType.AND, label: 'AND' },
    { value: FilterGroupType.OR, label: 'OR' },
  ]),
  formRules: computed(() => ({})),
  canAddMoreGroups: computed(() => true),
  advancedFiltersApplied: computed(() => false),
  isFieldLoading: vi.fn(() => false),
  getValueOptions: vi.fn(() => []),
  handleValueChange: vi.fn(),
  handleScroll: vi.fn(),
  handleSearch: vi.fn(),
  addFilterGroup: vi.fn(),
  addNestedFilter: vi.fn(),
  removeFilter: vi.fn(),
  toggleFilterGroupType: vi.fn(),
  toggleTopGroupType: vi.fn(),
  handleOpen: vi.fn(),
  handleClose: vi.fn(),
  handleClear: vi.fn(),
  handleApply: vi.fn(),
  canAddNestedFilter: vi.fn(() => true),
  handleFieldChange: vi.fn(),
  optionRenderer: vi.fn(),
  ...overrides,
})

let mockComposableReturn = createMockComposableReturn()

vi.mock('@/composables/useAdvancedFilters', () => ({
  useAdvancedFilters: vi.fn(() => mockComposableReturn),
  MAX_FILTER_GROUPS: 5,
  MAX_NESTED_FILTERS: 5,
}))

const SlotPassthrough = {
  template: '<div><slot /><slot name="header" /><slot name="header-content-right" /><slot name="footer" /><slot name="trigger" /><slot name="iconLeft" /><slot name="iconRight" /><slot name="icon" /></div>',
}

const mountComponent = () =>
  shallowMount(AdvancedFilters, {
    global: {
      plugins: [
        createTestingPinia({
          initialState: MOCK_PINIA_STATE,
          stubActions: false,
        }),
      ],
      provide: {
        store: { state: { locations: { currentLocation: { id: 'loc-1' } } } },
      },
      stubs: {
        HLDrawer: SlotPassthrough,
        HLDrawerContent: SlotPassthrough,
        HLHeaderLite: SlotPassthrough,
        HLHeaderLiteItem: SlotPassthrough,
        HLForm: SlotPassthrough,
        HLFormItem: SlotPassthrough,
        HLSectionFooter: SlotPassthrough,
        HLSectionFooterItem: SlotPassthrough,
        HLTooltip: SlotPassthrough,
      },
    },
  })

describe('AdvancedFilters.vue — rendering', () => {
  beforeEach(() => {
    mockComposableReturn = createMockComposableReturn()
  })

  it('renders the trigger button', () => {
    const wrapper = mountComponent()
    const btn = wrapper.find('#analytics-header-advanced-filter-icon')
    expect(btn.exists()).toBe(true)
  })

  it('trigger button color is gray when no filters applied', () => {
    const wrapper = mountComponent()
    const btn = wrapper.find('#analytics-header-advanced-filter-icon')
    expect(btn.attributes('color')).toBe('gray')
  })

  it('trigger button color is blue when filters applied', () => {
    mockComposableReturn = createMockComposableReturn({
      advancedFiltersApplied: computed(() => true),
    })
    const wrapper = mountComponent()
    const btn = wrapper.find('#analytics-header-advanced-filter-icon')
    expect(btn.attributes('color')).toBe('blue')
  })

  it('renders add-filter-group button', () => {
    const wrapper = mountComponent()
    const btn = wrapper.find('#add-filter-group-button')
    expect(btn.exists()).toBe(true)
  })

  it('add-filter-group button disabled when canAddMoreGroups is false', () => {
    mockComposableReturn = createMockComposableReturn({
      canAddMoreGroups: computed(() => false),
    })
    const wrapper = mountComponent()
    const btn = wrapper.find('#add-filter-group-button')
    expect(btn.attributes('disabled')).toBeDefined()
  })

  it('renders filter groups when localFilters has groups', () => {
    mockComposableReturn = createMockComposableReturn({
      localFilters: ref({
        group: FilterGroupType.OR,
        filters: [
          {
            group: FilterGroupType.AND,
            filters: [
              { field: 'city', operator: FilterOperator.IN, value: [] },
            ],
          },
        ],
      }),
    })
    const wrapper = mountComponent()
    const fieldSelect = wrapper.find('#filter-field-0-0')
    expect(fieldSelect.exists()).toBe(true)
  })

  it('does not render filter groups when localFilters is empty', () => {
    const wrapper = mountComponent()
    const fieldSelect = wrapper.find('#filter-field-0-0')
    expect(fieldSelect.exists()).toBe(false)
  })

  it('renders AND/OR toggle between filter groups when multiple groups exist', () => {
    mockComposableReturn = createMockComposableReturn({
      localFilters: ref({
        group: FilterGroupType.OR,
        filters: [
          {
            group: FilterGroupType.AND,
            filters: [{ field: 'city', operator: FilterOperator.IN, value: [] }],
          },
          {
            group: FilterGroupType.AND,
            filters: [{ field: 'region', operator: FilterOperator.IN, value: [] }],
          },
        ],
      }),
    })
    const wrapper = mountComponent()
    expect(wrapper.find('#filter-field-0-0').exists()).toBe(true)
    expect(wrapper.find('#filter-field-1-0').exists()).toBe(true)
  })
})

describe('AdvancedFilters.vue — user interactions', () => {
  beforeEach(() => {
    mockComposableReturn = createMockComposableReturn()
  })

  it('clicking trigger button calls handleOpen', async () => {
    const wrapper = mountComponent()
    await wrapper.find('#analytics-header-advanced-filter-icon').trigger('click')
    expect(mockComposableReturn.handleOpen).toHaveBeenCalled()
  })

  it('clicking add-filter-group calls addFilterGroup', async () => {
    const wrapper = mountComponent()
    await wrapper.find('#add-filter-group-button').trigger('click')
    expect(mockComposableReturn.addFilterGroup).toHaveBeenCalled()
  })

  it('clicking cancel button calls handleClose', async () => {
    const wrapper = mountComponent()
    const cancelBtn = wrapper.find('#cancel-filters-button')
    expect(cancelBtn.exists()).toBe(true)
    await cancelBtn.trigger('click')
    expect(mockComposableReturn.handleClose).toHaveBeenCalled()
  })

  it('clicking apply button calls handleApply', async () => {
    const wrapper = mountComponent()
    const applyBtn = wrapper.find('#apply-filters-button')
    expect(applyBtn.exists()).toBe(true)
    await applyBtn.trigger('click')
    expect(mockComposableReturn.handleApply).toHaveBeenCalled()
  })

  it('clicking clear button calls handleClear', async () => {
    const wrapper = mountComponent()
    const clearBtn = wrapper.find('#advanced-filters-clear-button')
    expect(clearBtn.exists()).toBe(true)
    await clearBtn.trigger('click')
    expect(mockComposableReturn.handleClear).toHaveBeenCalled()
  })

  it('clicking remove button calls removeFilter with correct indices', async () => {
    mockComposableReturn = createMockComposableReturn({
      localFilters: ref({
        group: FilterGroupType.OR,
        filters: [
          {
            group: FilterGroupType.AND,
            filters: [
              { field: 'city', operator: FilterOperator.IN, value: ['x'] },
            ],
          },
        ],
      }),
    })
    const wrapper = mountComponent()
    const removeBtns = wrapper.findAll('[aria-label="filters.removeFilter"]')
    expect(removeBtns.length).toBeGreaterThan(0)
    await removeBtns[0].trigger('click')
    expect(mockComposableReturn.removeFilter).toHaveBeenCalledWith(0, 0)
  })

  it('clicking add-nested-filter calls addNestedFilter with correct index', async () => {
    mockComposableReturn = createMockComposableReturn({
      localFilters: ref({
        group: FilterGroupType.OR,
        filters: [
          {
            group: FilterGroupType.AND,
            filters: [
              { field: 'city', operator: FilterOperator.IN, value: [] },
            ],
          },
        ],
      }),
    })
    const wrapper = mountComponent()
    const addNestedBtn = wrapper.find('#add-nested-filter-0')
    expect(addNestedBtn.exists()).toBe(true)
    await addNestedBtn.trigger('click')
    expect(mockComposableReturn.addNestedFilter).toHaveBeenCalledWith(0)
  })
})
