<script lang="ts" setup>
import { StatsAdapterFactory } from '@/factory/StatsAdapterFactory'
import { ANALYTICS_TYPE } from '@/helper/const'
import { useVueI18n } from '@/plugin/vue-i18n'
import { useFilters } from '@/store'
import { EventType } from '@/types'
import { UITable, UITextLgMedium } from '@platform-ui/ghl-ui'
import { computed, inject, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const filterStore = useFilters()
const store = inject<any>('store')
const emitter = inject<any>('emitter')

const t = useVueI18n()

const loading = ref(false)
const tableData = ref([])
const perPage = ref(10)
const page = ref(1)
const totalPages = ref(0)
const rawColumns = ref<any[]>([])

const columnsHeading = computed(() =>
  rawColumns.value.map(column => ({
    ...column,
    title: column.titleKey ? t(column.titleKey) : column.title,
  }))
)

/**
 * Handler for filter updates
 * Resets page and refetches data
 */
const handleFilterUpdate = () => {
  page.value = 1
  getData()
}

onMounted(() => {
  getData()
  // Listen for filter updates (including external analytics filters)
  emitter?.on('update-analytics-card-data', handleFilterUpdate)
})

onBeforeUnmount(() => {
  emitter?.off('update-analytics-card-data', handleFilterUpdate)
})

watch(
  () => [
    filterStore.getDateFilters,
    filterStore.tab,
    filterStore.type,
    filterStore.entityId,
  ],
  () => {
    page.value = 1
    getData()
  }
)

const pageChange = change => {
  page.value = change
  getData()
}

const getData = async () => {
  const dateFilters = filterStore.getDateFilters
  loading.value = true

  setTimeout(async () => {
    const service = StatsAdapterFactory(filterStore.type)
    service
      .getCountStatsList({
        eventType: filterStore.tab as EventType,
        locationId: store?.state?.locations?.currentLocation?.id,
        fromDate: dateFilters.current.start,
        toDate: dateFilters.current.end,
        type: filterStore.type,
        limit: perPage.value,
        offset: perPage.value * (page.value - 1),
      })
      .then(response => {
        rawColumns.value = response?.columnsHeading || []
        tableData.value = response?.list
        totalPages.value = Math.ceil(response?.count / perPage.value)
        if (totalPages.value < page.value) {
          page.value = 1
        }
      })
      .catch(err => console.error(err))
      .finally(() => {
        loading.value = false
      })
  }, 110)
}

const getTitle = computed(() => {
  if (filterStore.type === ANALYTICS_TYPE.QR_CODE) {
    return t('table.qrScan')
  }
  if (
    filterStore.type === ANALYTICS_TYPE.FORM ||
    filterStore.type === ANALYTICS_TYPE.SURVEY
  ) {
    if (filterStore.entityId) {
      return t('table.slideViews')
    }
    const translatedTabName = t(filterStore.tabName)
    return translatedTabName === filterStore.tabName
      ? t('page_view')
      : translatedTabName
  }
  if (filterStore.type === ANALYTICS_TYPE.EXTERNAL_ANALYTICS) {
    return t('allForms')
  }
  const translatedTabName = t(filterStore.tabName)
  return translatedTabName === filterStore.tabName
    ? t('page_view')
    : translatedTabName
})
</script>

<template>
  <div class="mt-4">
    <UITextLgMedium class="text-gray-900 mb-2"> {{ getTitle }}</UITextLgMedium>
    <UITable
      id="data-list"
      transparent
      :columns="columnsHeading"
      :data="tableData"
      :pageCount="totalPages"
      :page="page"
      :loading="loading"
      :enableTextSearch="false"
      @update:page="pageChange"
    />
  </div>
</template>
