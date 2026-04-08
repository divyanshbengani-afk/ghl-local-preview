import { StatsAdapterFactory } from '@/factory/StatsAdapterFactory'
import { useVueI18n } from '@/plugin/vue-i18n'
import type { FieldValueCacheEntry } from '@/store'
import { useFilters } from '@/store'
import {
  AdvancedFilters as AdvancedFiltersType,
  FilterCondition,
  FilterField,
  FilterGroupType,
  FilterOperator,
} from '@/types'
import { HLEllipsis } from '@platform-ui/highrise'
import { cloneDeep, debounce } from 'lodash'
import type { Ref } from 'vue'
import { computed, h, nextTick, onUnmounted, ref, watch } from 'vue'

export const MAX_FILTER_GROUPS = 5
export const MAX_NESTED_FILTERS = 5
export const CACHE_DURATION = 60 * 60 * 1000
export const PAGE_LIMIT = 20
export const MAX_FETCH_RETRIES = 5

type SelectOption = {
  label: string
  value: string
  renderOption?: (value: string) => any
}

interface FormInstance {
  restoreValidation: () => void
  validate: () => Promise<void>
}

interface ParentStore {
  state: {
    locations?: {
      currentLocation?: { id?: string }
    }
  }
}

/**
 * @description Manages advanced filter state, option fetching with caching, validation, and filter application
 * @param store - Parent Vuex store providing location context
 * @param formRef - Ref to the HLForm instance for validation control
 * @returns Reactive filter state, CRUD operations, option loaders, and drawer lifecycle handlers
 */
export function useAdvancedFilters(store: ParentStore, formRef: Ref<FormInstance | null>) {
  const filterStore = useFilters()
  const t = useVueI18n()
  const showAdvancedFilters = ref(false)

  const localFilters = ref<AdvancedFiltersType>({
    group: FilterGroupType.OR,
    filters: [],
  })

  const initializeFilters = () => {
    if (filterStore.advancedFilters && filterStore.advancedFilters.filters) {
      localFilters.value = cloneDeep(filterStore.advancedFilters)
    } else {
      localFilters.value = {
        group: FilterGroupType.OR,
        filters: [],
      }
    }
  }

  const fieldOptions = computed<SelectOption[]>(() => {
    return filterStore.filterFields.map(field => ({
      label: t(field.labelKey),
      value: field.field,
    }))
  })

  const operatorOptions = computed<SelectOption[]>(() => [
    { label: t('filters.operators.is'), value: FilterOperator.IN },
    { label: t('filters.operators.isNot'), value: FilterOperator.NOT_IN },
  ])

  const getCacheKey = (field: FilterField, search = ''): string => {
    const dateFilters = filterStore.getDateFilters
    return `${field}-${filterStore.entityId}-${dateFilters.current.start}-${dateFilters.current.end}-${filterStore.type}-${search}`
  }

  const isCacheValid = (cacheEntry: FieldValueCacheEntry | undefined): boolean => {
    if (!cacheEntry) return false
    if (cacheEntry.loading) return true
    if (cacheEntry.failed) return false
    return Date.now() - cacheEntry.timestamp < CACHE_DURATION
  }

  const isRetriesExhausted = (cacheEntry: FieldValueCacheEntry | undefined): boolean =>
    Boolean(cacheEntry?.failed && (cacheEntry.retries ?? 0) >= MAX_FETCH_RETRIES)

  const isFieldLoading = (field: FilterField, search = ''): boolean => {
    const cacheKey = getCacheKey(field, search)
    const cachedValue = filterStore.getFieldValueCacheEntry(cacheKey)
    return cachedValue?.loading || false
  }

  const fetchFieldFilterValues = async (field: FilterField, offset = 0, search = '', append = false): Promise<SelectOption[]> => {
    const cacheKey = getCacheKey(field, search)
    const cachedValue = filterStore.getFieldValueCacheEntry(cacheKey)

    const fieldConfig = filterStore.filterFields.find(f => f.field === field)
    const usePagination = fieldConfig?.infiniteScroll || false

    const existingData = append && cachedValue?.data ? cachedValue.data : []

    if (!usePagination && offset === 0 && isCacheValid(cachedValue) && !cachedValue?.loading) {
      return cachedValue?.data || []
    }

    if (cachedValue?.loading) {
      return cachedValue.data
    }

    filterStore.setFieldValueCacheEntry(cacheKey, {
      data: existingData,
      timestamp: Date.now(),
      loading: true,
      offset,
      hasMore: cachedValue?.hasMore || false,
      searchQuery: search,
      failed: cachedValue?.failed,
      retries: cachedValue?.retries ?? 0,
    })

    try {
      const locationId = store.state.locations?.currentLocation?.id
      if (!locationId) {
        filterStore.setFieldValueCacheEntry(cacheKey, {
          data: existingData,
          timestamp: Date.now(),
          loading: false,
          offset,
          hasMore: false,
          searchQuery: search,
          failed: false,
          retries: 0,
        })
        return existingData
      }

      const dateFilters = filterStore.getDateFilters
      const adapter = StatsAdapterFactory(filterStore.type)

      if (!adapter.getFieldFilterValues) {
        filterStore.setFieldValueCacheEntry(cacheKey, {
          data: existingData,
          timestamp: Date.now(),
          loading: false,
          offset,
          hasMore: false,
          searchQuery: search,
          failed: false,
          retries: 0,
        })
        return existingData
      }

      const response = await adapter.getFieldFilterValues({
        locationId,
        fromDate: dateFilters.current.start,
        toDate: dateFilters.current.end,
        entityId: filterStore.entityId,
        type: filterStore.type,
        field,
        ...(usePagination && { limit: PAGE_LIMIT, offset }),
        ...(search && { search }),
      })

      const { label: labelTransform, renderLabel } = fieldConfig || {}

      const newOptions: SelectOption[] = response.values.map(item => ({
        label: labelTransform ? labelTransform(item.value) : item.label || item.value,
        renderOption: renderLabel ?? undefined,
        value: item.value,
      }))

      const hasMore = usePagination ? newOptions.length === PAGE_LIMIT : false
      const finalData = append ? [...existingData, ...newOptions] : newOptions

      filterStore.setFieldValueCacheEntry(cacheKey, {
        data: finalData,
        timestamp: Date.now(),
        loading: false,
        offset: offset + newOptions.length,
        hasMore,
        searchQuery: search,
        failed: false,
        retries: 0,
      })

      return finalData
    } catch (error) {
      console.error(`Error fetching filter values for ${field}:`, error)
      const nextRetries = (cachedValue?.retries ?? 0) + 1
      filterStore.setFieldValueCacheEntry(cacheKey, {
        data: existingData,
        timestamp: Date.now(),
        loading: false,
        offset,
        hasMore: false,
        searchQuery: search,
        failed: true,
        retries: nextRetries,
      })
      return existingData
    }
  }

  const getValueOptions = (field: FilterField, search = '', selectedValues: string[] = []): SelectOption[] => {
    const cacheKey = getCacheKey(field, search)
    const cachedValue = filterStore.getFieldValueCacheEntry(cacheKey)
    const cachedData = cachedValue?.data ?? []

    const shouldFetch = !cachedValue || (cachedValue.failed && !isRetriesExhausted(cachedValue))
    if (shouldFetch) {
      fetchFieldFilterValues(field, 0, search, false)
    }

    const cachedSet = new Set(cachedData.map(o => o.value))
    const missingSelected = (selectedValues || []).filter(v => v && !cachedSet.has(v))
    if (!missingSelected?.length) {
      return cachedData
    }

    const fieldConfig = filterStore.filterFields.find(f => f.field === field)
    const { label: labelTransform, renderLabel } = fieldConfig || {}
    const storedSelected = filterStore.getSelectedFieldValueOptions(field)
    const storedByValue = new Map(storedSelected.map(o => [o.value, o]))
    const preservedOptions: SelectOption[] = missingSelected.map(value => {
      const stored = storedByValue.get(value)
      if (stored) return { ...stored, renderOption: stored.renderOption ?? renderLabel ?? undefined }
      return null
    })
    return [...preservedOptions.filter(Boolean), ...cachedData]
  }

  const syncFieldSelectedOptions = (field: FilterField, values: string[], search = '') => {
    const options = !values?.length ? [] : getValueOptions(field, search, values).filter(o => values.includes(o.value))
    filterStore.setSelectedFieldValueOptions(field, options)
  }

  const handleValueChange = (condition: FilterCondition, newValue: string[] | undefined) => {
    const search = fieldSearchQueries.value.get(condition.field) ?? ''
    syncFieldSelectedOptions(condition.field, newValue ?? [], search)
  }

  const handleScroll = async (field: FilterField, search = '') => {
    const fieldConfig = filterStore.filterFields.find(f => f.field === field)
    if (!fieldConfig?.infiniteScroll) return

    const cacheKey = getCacheKey(field, search)
    const cachedValue = filterStore.getFieldValueCacheEntry(cacheKey)

    if (!cachedValue || cachedValue.loading || !cachedValue.hasMore) return

    await fetchFieldFilterValues(field, cachedValue.offset, search, true)
  }

  const fieldSearchQueries = ref<Map<FilterField, string>>(new Map())

  const handleSearch = debounce(async (field: FilterField, searchQuery: string) => {
    const fieldConfig = filterStore.filterFields.find(f => f.field === field)
    if (!fieldConfig?.searchable) return

    fieldSearchQueries.value.set(field, searchQuery)

    await fetchFieldFilterValues(field, 0, searchQuery, false)
  }, 300)

  onUnmounted(() => {
    handleSearch.cancel()
  })

  watch(
    () => [filterStore.start, filterStore.end, filterStore.entityId, filterStore.type],
    (newVals, oldVals) => {
      const typeChanged = Boolean(oldVals && newVals[3] !== oldVals[3])
      filterStore.clearFieldValueCache(typeChanged)
    }
  )

  const conditionOptions = computed<{ value: FilterGroupType; label: string }[]>(() => [
    { value: FilterGroupType.AND, label: t('filters.and') },
    { value: FilterGroupType.OR, label: t('filters.or') },
  ])

  const addFilterGroup = () => {
    if (localFilters.value.filters.length >= MAX_FILTER_GROUPS) return

    localFilters.value.filters.push({
      group: FilterGroupType.AND,
      filters: [createEmptyFilter()],
    })
  }

  const addNestedFilter = (filterGroupIndex: number) => {
    const filterGroup = localFilters.value.filters[filterGroupIndex]
    if (!filterGroup) return

    if (filterGroup.filters.length >= MAX_NESTED_FILTERS) return

    filterGroup.filters.push(createEmptyFilter())
  }

  const createEmptyFilter = (): FilterCondition => ({
    field: 'city',
    operator: FilterOperator.IN,
    value: undefined,
  })

  const removeFilter = (filterGroupIndex: number, conditionIndex: number) => {
    const filterGroup = localFilters.value.filters[filterGroupIndex]
    if (!filterGroup) return

    filterGroup.filters.splice(conditionIndex, 1)

    if (!filterGroup.filters?.length) {
      localFilters.value.filters.splice(filterGroupIndex, 1)
    }
  }

  const toggleFilterGroupType = (filterGroupIndex: number, type: FilterGroupType) => {
    const filterGroup = localFilters.value.filters[filterGroupIndex]
    if (!filterGroup) return

    filterGroup.group = type
  }

  const toggleTopGroupType = (type: FilterGroupType) => {
    localFilters.value.group = type
  }

  const handleOpen = () => {
    showAdvancedFilters.value = true
    initializeFilters()
    const byField = new Map<FilterField, string[]>()
    for (const fg of localFilters.value.filters) {
      for (const c of fg.filters) {
        const value = c.value ?? []
        if (!value.length) continue
        const existing = byField.get(c.field) ?? []
        byField.set(c.field, [...new Set([...existing, ...value])])
      }
    }
    byField.forEach((values, field) => syncFieldSelectedOptions(field, values, ''))
    nextTick(() => {
      formRef.value?.restoreValidation()
    })
  }

  const handleClose = () => {
    showAdvancedFilters.value = false
  }

  const handleClear = () => {
    localFilters.value = {
      group: FilterGroupType.OR,
      filters: [],
    }
    formRef.value?.restoreValidation()
  }

  const handleApply = async () => {
    if (!formRef.value) return

    try {
      await formRef.value.validate()
      filterStore.setAdvancedFilters(localFilters.value)
      showAdvancedFilters.value = false
    } catch (error) {
      console.error('Form validation failed:', error)
    }
  }

  const canAddMoreGroups = computed(() => {
    return localFilters.value.filters.length < MAX_FILTER_GROUPS
  })

  const canAddNestedFilter = (filterGroupIndex: number): boolean => {
    const filterGroup = localFilters.value.filters[filterGroupIndex]
    if (!filterGroup) return false

    return filterGroup.filters.length < MAX_NESTED_FILTERS
  }

  const handleFieldChange = (condition: FilterCondition) => {
    if ([FilterOperator.IN, FilterOperator.NOT_IN].includes(condition.operator)) {
      condition.value = []
    }
  }

  const optionRenderer = (option: SelectOption) => {
    if (option.renderOption) {
      return option.renderOption(option.value)
    }

    return h(
      HLEllipsis,
      {
        id: `filter-option-ellipsis-${option.value}`,
        tooltipProps: { width: 260 },
      },
      () => option.label ?? ''
    )
  }

  const formRules = computed(() => {
    const rules: Record<string, any> = {}

    localFilters.value.filters.forEach((filterGroup, groupIndex) => {
      filterGroup.filters.forEach((condition, conditionIndex) => {
        const basePath = `filters[${groupIndex}].filters[${conditionIndex}]`

        rules[`${basePath}.field`] = {
          required: true,
          message: t('filters.validation.fieldRequired'),
          trigger: ['blur', 'change'],
        }

        rules[`${basePath}.operator`] = {
          required: true,
          message: t('filters.validation.operatorRequired'),
          trigger: ['blur', 'change'],
        }

        rules[`${basePath}.value`] = {
          required: true,
          type: 'array',
          min: 1,
          message: t('filters.validation.valueRequired'),
          trigger: ['blur', 'change'],
        }
      })
    })

    return rules
  })

  const advancedFiltersApplied = computed(() => {
    return filterStore.advancedFilters?.filters?.length > 0
  })

  return {
    t,
    filterStore,
    showAdvancedFilters,
    localFilters,
    fieldOptions,
    operatorOptions,
    conditionOptions,
    formRules,
    advancedFiltersApplied,
    canAddMoreGroups,
    fieldSearchQueries,
    MAX_FILTER_GROUPS,
    MAX_NESTED_FILTERS,
    getCacheKey,
    isCacheValid,
    isRetriesExhausted,
    isFieldLoading,
    fetchFieldFilterValues,
    getValueOptions,
    syncFieldSelectedOptions,
    initializeFilters,
    createEmptyFilter,
    optionRenderer,
    handleOpen,
    handleClose,
    handleClear,
    handleApply,
    handleFieldChange,
    handleValueChange,
    handleScroll,
    handleSearch,
    addFilterGroup,
    addNestedFilter,
    removeFilter,
    toggleFilterGroupType,
    toggleTopGroupType,
    canAddNestedFilter,
  }
}
