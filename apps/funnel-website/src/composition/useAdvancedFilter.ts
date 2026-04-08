import { ref, computed } from 'vue'
import { useVueI18n } from '@/plugin/vue-i18n'

export type FilterType =
  | 'status'
  | 'steps'
  | 'updated'
  | 'editor'
  | 'perf_views'
  | 'perf_conv'
  | 'perf_revenue'
  | 'perf_optins'
  | 'domain'
  | 'tag'

export type FilterCondition =
  | 'is'
  | 'is_not'
  | 'gt'
  | 'lt'
  | 'between'
  | 'contains'
  | 'last_n_days'

export interface FilterChip {
  id: string
  type: FilterType
  condition: FilterCondition
  value: string | number | [number, number]
  label: string
}

export interface AdvancedFilterState {
  selectedType: FilterType | ''
  selectedCondition: FilterCondition | ''
  selectedValue: string | number | ''
}

const NUMERIC_FILTER_TYPES: FilterType[] = [
  'steps',
  'perf_views',
  'perf_optins',
  'perf_revenue',
  'perf_conv',
]

const buildHumanLabel = (
  type: FilterType,
  condition: FilterCondition,
  value: string | number | '',
  t: ReturnType<typeof useVueI18n>
): string => {
  const typeLabel = t(`advancedFilter.type.${type}`)
  const conditionSymbol = (() => {
    switch (condition) {
      case 'is':
        return t('advancedFilter.condition.is')
      case 'is_not':
        return t('advancedFilter.condition.is_not')
      case 'gt':
        return '>'
      case 'lt':
        return '<'
      case 'between':
        return t('advancedFilter.condition.between')
      case 'contains':
        return t('advancedFilter.condition.contains')
      case 'last_n_days':
        return t('advancedFilter.condition.last_n_days')
      default:
        return condition
    }
  })()
  return `${typeLabel} ${conditionSymbol} ${value}`
}

export const useAdvancedFilter = () => {
  const t = useVueI18n()

  const isOpen = ref<boolean>(false)

  const activeFilters = ref<FilterChip[]>([])

  const builderState = ref<AdvancedFilterState>({
    selectedType: '',
    selectedCondition: '',
    selectedValue: '',
  })

  const activeFilterCount = computed<number>(() => activeFilters.value.length)

  const conditionOptions = computed<
    { label: string; value: FilterCondition }[]
  >(() => {
    const type = builderState.value.selectedType
    if (!type) return []

    if (type === 'status') {
      return [
        { label: t('advancedFilter.condition.is'), value: 'is' },
        { label: t('advancedFilter.condition.is_not'), value: 'is_not' },
      ]
    }

    if (NUMERIC_FILTER_TYPES.includes(type as FilterType)) {
      return [
        { label: t('advancedFilter.condition.gt'), value: 'gt' },
        { label: t('advancedFilter.condition.lt'), value: 'lt' },
        { label: t('advancedFilter.condition.between'), value: 'between' },
      ]
    }

    if (type === 'updated') {
      return [
        {
          label: t('advancedFilter.condition.last_n_days'),
          value: 'last_n_days',
        },
        { label: t('advancedFilter.condition.between'), value: 'between' },
      ]
    }

    if (type === 'editor' || type === 'domain' || type === 'tag') {
      return [
        { label: t('advancedFilter.condition.is'), value: 'is' },
        { label: t('advancedFilter.condition.contains'), value: 'contains' },
      ]
    }

    return []
  })

  const filterTypeOptions = computed<{ label: string; value: FilterType }[]>(() => [
    { label: t('advancedFilter.type.status'), value: 'status' },
    { label: t('advancedFilter.type.steps'), value: 'steps' },
    { label: t('advancedFilter.type.updated'), value: 'updated' },
    { label: t('advancedFilter.type.perf_views'), value: 'perf_views' },
    { label: t('advancedFilter.type.perf_optins'), value: 'perf_optins' },
    { label: t('advancedFilter.type.perf_revenue'), value: 'perf_revenue' },
    { label: t('advancedFilter.type.perf_conv'), value: 'perf_conv' },
    { label: t('advancedFilter.type.domain'), value: 'domain' },
  ])

  const canAddFilter = computed<boolean>(() => {
    const { selectedType, selectedCondition, selectedValue } =
      builderState.value
    return (
      selectedType !== '' &&
      selectedCondition !== '' &&
      selectedValue !== '' &&
      selectedValue !== null &&
      selectedValue !== undefined
    )
  })

  const togglePanel = (): void => {
    isOpen.value = !isOpen.value
  }

  const onFilterTypeChange = (type: FilterType | ''): void => {
    builderState.value = {
      selectedType: type,
      selectedCondition: '',
      selectedValue: '',
    }
  }

  const onFilterConditionChange = (condition: FilterCondition): void => {
    builderState.value = {
      ...builderState.value,
      selectedCondition: condition,
      selectedValue: '',
    }
  }

  const onFilterValueChange = (value: string | number): void => {
    builderState.value = {
      ...builderState.value,
      selectedValue: value,
    }
  }

  const addFilter = (): void => {
    const { selectedType, selectedCondition, selectedValue } =
      builderState.value

    if (!selectedType || !selectedCondition || selectedValue === '') return

    const chip: FilterChip = {
      id: crypto.randomUUID(),
      type: selectedType as FilterType,
      condition: selectedCondition as FilterCondition,
      value: selectedValue,
      label: buildHumanLabel(
        selectedType as FilterType,
        selectedCondition as FilterCondition,
        selectedValue,
        t
      ),
    }

    activeFilters.value = [...activeFilters.value, chip]

    builderState.value = {
      selectedType: '',
      selectedCondition: '',
      selectedValue: '',
    }
  }

  const removeFilter = (id: string): void => {
    activeFilters.value = activeFilters.value.filter(chip => chip.id !== id)
  }

  const clearAllFilters = (): void => {
    activeFilters.value = []
    builderState.value = {
      selectedType: '',
      selectedCondition: '',
      selectedValue: '',
    }
  }

  return {
    isOpen,
    activeFilters,
    builderState,
    activeFilterCount,
    conditionOptions,
    filterTypeOptions,
    canAddFilter,
    togglePanel,
    onFilterTypeChange,
    onFilterConditionChange,
    onFilterValueChange,
    addFilter,
    removeFilter,
    clearAllFilters,
  }
}
