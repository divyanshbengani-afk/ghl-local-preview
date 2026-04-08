<script lang="ts" setup>
import { useVueI18n } from '@/plugin/vue-i18n'
import { ExternalAnalyticsService } from '@/service/ExternalAnalyticsService'
import { FilterOption, useFilters } from '@/store'
import { ChevronDownIcon } from '@gohighlevel/ghl-icons/24/outline'
import {
  UIButton,
  UIPopover,
  UISelect,
  UITextSmMedium,
  UITextSmRegular,
} from '@platform-ui/ghl-ui'
import { computed, inject, onMounted, ref, watch } from 'vue'
/**
 * Interface for select option with unique key
 */
interface SelectOption {
  value: string
  label: string
  originalValue: string
}

/**
 * Separator used for creating unique values
 * Using a character combination unlikely to appear in actual values
 */
const UNIQUE_SEPARATOR = ':::idx:::'

const filterStore = useFilters()
const store = inject<any>('store')
const emitter = inject<any>('emitter')
const t = useVueI18n()

const isLoading = ref<boolean>(false)
const isPopoverOpen = ref<boolean>(false)

/**
 * Computed property for active filters count
 */
const activeFiltersCount = computed(() => filterStore.getActiveFiltersCount)

/**
 * Computed property for button label
 */
const buttonLabel = computed(() => {
  const count = activeFiltersCount.value
  return count > 0 ? `${t('externalAnalytics.filter')} (${count})` : t('externalAnalytics.filter')
})

/**
 * Create unique options from filter options
 * Makes values unique by appending index while preserving original value
 * @param options - Original filter options
 * @param prefix - Prefix for generating unique values
 * @returns Array of select options with unique values
 */
const createUniqueOptions = (options: FilterOption[], prefix: string): SelectOption[] => {
  return options.map((option, index) => {
    const label = option.label || option.value
    // Create unique value by appending prefix and index
    // This ensures uniqueness even if original values are duplicated
    const uniqueValue = `${option.value}${UNIQUE_SEPARATOR}${prefix}${index}`
    
    return {
      value: uniqueValue,
      label: label,
      originalValue: option.value,
    }
  })
}

/**
 * Extract original value from unique value
 * @param uniqueValue - The unique value with separator
 * @returns Original value for backend filtering
 */
const extractOriginalValue = (uniqueValue: string): string => {
  if (!uniqueValue) return ''
  const separatorIndex = uniqueValue.indexOf(UNIQUE_SEPARATOR)
  return separatorIndex > -1 ? uniqueValue.substring(0, separatorIndex) : uniqueValue
}

/**
 * Find unique value from original value
 * @param originalValue - The original value
 * @param options - Array of select options
 * @returns The unique value if found, otherwise empty string
 */
const findUniqueValue = (originalValue: string | null, options: SelectOption[]): string => {
  if (!originalValue) return ''
  const option = options.find(opt => opt.originalValue === originalValue)
  return option?.value || ''
}

/**
 * Computed property for forms options with "All Forms" option
 * Each option has a unique value for proper dropdown rendering
 */
const formOptions = computed(() => {
  const allOption: SelectOption = {
    value: '',
    label: t('externalAnalytics.allForms'),
    originalValue: '',
  }
  const uniqueOptions = createUniqueOptions(
    filterStore.externalAnalyticsFilters.availableForms,
    'form'
  )
  return [allOption, ...uniqueOptions]
})

/**
 * Computed property for pages options with "All Pages" option
 * Each option has a unique value for proper dropdown rendering
 */
const pageOptions = computed(() => {
  const allOption: SelectOption = {
    value: '',
    label: t('externalAnalytics.allPages'),
    originalValue: '',
  }
  const uniqueOptions = createUniqueOptions(
    filterStore.externalAnalyticsFilters.availablePages,
    'page'
  )
  return [allOption, ...uniqueOptions]
})

/**
 * Computed property for domains options with "All Domains" option
 * Each option has a unique value for proper dropdown rendering
 */
const domainOptions = computed(() => {
  const allOption: SelectOption = {
    value: '',
    label: t('externalAnalytics.allDomains'),
    originalValue: '',
  }
  const uniqueOptions = createUniqueOptions(
    filterStore.externalAnalyticsFilters.availableDomains,
    'domain'
  )
  return [allOption, ...uniqueOptions]
})

/**
 * Selected form value (v-model)
 * Uses unique value for dropdown but extracts original value for store
 */
const selectedForm = computed({
  get: () => {
    const originalValue = filterStore.externalAnalyticsFilters.selectedForm
    return findUniqueValue(originalValue, formOptions.value)
  },
  set: (uniqueValue: string) => {
    const originalValue = extractOriginalValue(uniqueValue)
    filterStore.setExternalFormFilter(originalValue || null)
    emitter.emit('update-analytics-card-data')
  },
})

/**
 * Selected page value (v-model)
 * Uses unique value for dropdown but extracts original value for store
 */
const selectedPage = computed({
  get: () => {
    const originalValue = filterStore.externalAnalyticsFilters.selectedPage
    return findUniqueValue(originalValue, pageOptions.value)
  },
  set: (uniqueValue: string) => {
    const originalValue = extractOriginalValue(uniqueValue)
    filterStore.setExternalPageFilter(originalValue || null)
    emitter.emit('update-analytics-card-data')
  },
})

/**
 * Selected domain value (v-model)
 * Uses unique value for dropdown but extracts original value for store
 */
const selectedDomain = computed({
  get: () => {
    const originalValue = filterStore.externalAnalyticsFilters.selectedDomain
    return findUniqueValue(originalValue, domainOptions.value)
  },
  set: (uniqueValue: string) => {
    const originalValue = extractOriginalValue(uniqueValue)
    filterStore.setExternalDomainFilter(originalValue || null)
    emitter.emit('update-analytics-card-data')
  },
})

/**
 * Clear all filters
 */
const clearFilters = () => {
  filterStore.clearExternalFilters()
  emitter.emit('update-analytics-card-data')
}

/**
 * Fetch filter options from backend
 */
const fetchFilterOptions = async () => {
  try {
    isLoading.value = true
    const locationId = store?.state?.locations?.currentLocation?.id
    const dateFilters = filterStore.getDateFilters

    const response = await ExternalAnalyticsService.getFilterOptions({
      locationId,
      fromDate: dateFilters.current.start,
      toDate: dateFilters.current.end,
      domain: filterStore.externalAnalyticsFilters.selectedDomain || undefined,
    })

    const data = response?.data
    if (data) {
      filterStore.setExternalFilterOptions(
        data.forms || [],
        data.pages || [],
        data.domains || []
      )

      const pageValues = new Set(
        (data.pages || []).map((option: FilterOption) => option.value)
      )
      const formValues = new Set(
        (data.forms || []).map((option: FilterOption) => option.value)
      )

      let didClear = false
      if (
        filterStore.externalAnalyticsFilters.selectedPage &&
        !pageValues.has(filterStore.externalAnalyticsFilters.selectedPage)
      ) {
        filterStore.setExternalPageFilter(null)
        didClear = true
      }

      if (
        filterStore.externalAnalyticsFilters.selectedForm &&
        !formValues.has(filterStore.externalAnalyticsFilters.selectedForm)
      ) {
        filterStore.setExternalFormFilter(null)
        didClear = true
      }

      if (didClear) {
        emitter.emit('update-analytics-card-data')
      }
    }
  } catch (error) {
    console.error('Failed to fetch filter options:', error)
  } finally {
    isLoading.value = false
  }
}

/**
 * Refetch filter options when date range changes
 */
watch(
  [
    () => filterStore.start,
    () => filterStore.end,
    () => filterStore.externalAnalyticsFilters.selectedDomain,
  ],
  () => {
    fetchFilterOptions()
  }
)

onMounted(() => {
  fetchFilterOptions()
})
</script>

<template>
  <UIPopover
    v-model:show="isPopoverOpen"
    trigger="click"
    placement="bottom-start"
    :show-arrow="false"
    raw
  >
    <template #trigger>
      <UIButton
        id="external-analytics-filter-btn"
        type="default"
        size="medium"
        :class="[
          'flex items-center gap-1',
          activeFiltersCount > 0 ? 'border-primary-600 text-primary-600' : '',
        ]"
      >
        {{ buttonLabel }}
        <ChevronDownIcon class="w-4 h-4" />
      </UIButton>
    </template>

    <div
      class="bg-white rounded-lg shadow-lg border border-gray-200 p-4 min-w-[280px]"
    >
      <!-- Header -->
      <div class="flex items-center justify-between mb-4">
        <UITextSmMedium class="text-gray-900">
          {{ t('externalAnalytics.filterBy') }}
        </UITextSmMedium>
        <UIButton
          v-if="activeFiltersCount > 0"
          id="external-analytics-filter-clear-btn"
          type="link"
          size="small"
          @click="clearFilters"
        >
          {{ t('externalAnalytics.clear') }}
        </UIButton>
      </div>

      <!-- Domains Filter -->
      <div class="mb-4">
        <UITextSmRegular class="text-gray-700 mb-1.5">
          {{ t('externalAnalytics.domains') }}
        </UITextSmRegular>
        <UISelect
          id="external-analytics-filter-domains"
          v-model:value="selectedDomain"
          :options="domainOptions"
          :loading="isLoading"
          :clearable="false"
          :placeholder="t('externalAnalytics.selectDomain')"
          class="w-full"
        />
      </div>

      <!-- Pages Filter -->
      <div class="mb-4">
        <UITextSmRegular class="text-gray-700 mb-1.5">
          {{ t('externalAnalytics.pages') }}
        </UITextSmRegular>
        <UISelect
          id="external-analytics-filter-pages"
          v-model:value="selectedPage"
          :options="pageOptions"
          :loading="isLoading"
          :clearable="false"
          :placeholder="t('externalAnalytics.selectPage')"
          class="w-full"
        />
      </div>

      <!-- Forms Filter -->
      <div>
        <UITextSmRegular class="text-gray-700 mb-1.5">
          {{ t('externalAnalytics.forms') }}
        </UITextSmRegular>
        <UISelect
          id="external-analytics-filter-forms"
          v-model:value="selectedForm"
          :options="formOptions"
          :loading="isLoading"
          :clearable="false"
          :placeholder="t('externalAnalytics.selectForm')"
          class="w-full"
        />
      </div>
    </div>
  </UIPopover>
</template>
