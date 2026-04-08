<script lang="ts" setup>
  import { StatsAdapterFactory } from '@/factory/StatsAdapterFactory'
import { ANALYTICS_TYPE } from '@/helper/const'
import { useFilters } from '@/store'
import { EventType } from '@/types'
import { UICard, UITextLgMedium, UITextSmRegular } from '@platform-ui/ghl-ui'
import { debounce } from 'lodash'
import moment from 'moment'
import { computed, inject, onBeforeUnmount, onMounted, PropType, ref, watch } from 'vue'
import ChartComponent from './../ChartComponent.vue'
import TotalSummaryComponent from './TotalSummaryComponent.vue'

const props = defineProps({
    cardName: {
      type: String,
      required: true,
    },
    assetType: {
      type: String,
      required: false,
      default: '',
    },
    eventType: {
      type: String as PropType<EventType>,
      required: false,
      default: '',
    },
})

const emit = defineEmits<{
    (event: 'pageView', data: any): void
}>()

const filterStore = useFilters()
const store = inject<any>('store')
const emitter = inject<any>('emitter')
const xAxisData = ref()
const yAxisData = ref()
const isLoading = ref(true)
let isUpdating = false
const eventType = computed(() => props.eventType || filterStore.tab)

onMounted(() => {
  getData()
  // Listen for filter updates (including external analytics filters)
  emitter?.on('update-analytics-card-data', getData)
})

onBeforeUnmount(() => {
    emitter?.off('update-analytics-card-data', getData)
})

const getUniqueRecords = () => {
    switch (eventType.value as EventType) {
      case 'page_view':
      case 'qr_scan':
      case 'total_page_views':
        return true
      default:
        return false
    }
}

const showSummaryComponent = computed(() => {
    switch (filterStore.type) {
      case ANALYTICS_TYPE.QR_CODE:
        return true
      case ANALYTICS_TYPE.EXTERNAL_ANALYTICS:
        // Show summary for page views tab in external analytics
        return filterStore.tab === 'total_page_views'
      default:
        return false
    }
})

const getData = async () => {
    if (isUpdating) return

    try {
      isUpdating = true
      const dateFilters = filterStore.getDateFilters
      isLoading.value = true
      const params: any = {
        eventType: eventType.value as EventType,
        unique: getUniqueRecords(),
        locationId: store?.state?.locations?.currentLocation?.id,
        entityId: filterStore.entityId,
        fromDate: dateFilters.current.start,
        toDate: dateFilters.current.end,
        type: filterStore.type,
      }

      const service = StatsAdapterFactory(filterStore.type)
      const data = await service.getCountStatsGraph(params)
      xAxisData.value = data?.xAxis?.data
      yAxisData.value = data?.yAxis
      if (props.assetType === 'blog') {
        emit('pageView', data?.yAxis)
      }
    } catch (e) {
      console.error('Failed to get graph data')
    } finally {
      isLoading.value = false
      isUpdating = false
    }
}

  watch(
    [() => filterStore.start, () => filterStore.end, () => eventType.value, () => filterStore.type, () => filterStore.entityId,() => filterStore.advancedFilters,],
    debounce(() => {
      if (!isUpdating) {
        getData()
      }
    }, 100),
    { deep: true }
  )
</script>
<template>
  <UICard>
    <div class="flex items-center space-x-2 mb-3">
      <UITextLgMedium class="text-gray-900">{{ cardName }}</UITextLgMedium>
      <slot name="tooltip"></slot>
    </div>
    <UITextSmRegular>
      {{ moment(filterStore.getDateFilters.current.start).format('ll') }} -
      {{ moment(filterStore.getDateFilters.current.end).format('ll') }}
    </UITextSmRegular>
    <div class="h-[300px]">
      <ChartComponent
        :x-axis-data="xAxisData"
        :y-axis-data="yAxisData"
        :loading="isLoading"
        :assetType="assetType"
        :eventType="eventType"
      ></ChartComponent>
    </div>
    <slot name="summary">
      <TotalSummaryComponent :key="eventType" v-if="showSummaryComponent" />
    </slot>
  </UICard>
</template>
