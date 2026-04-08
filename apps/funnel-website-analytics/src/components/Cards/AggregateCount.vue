<script lang="ts" setup>
import { formatCount } from '@/helper/utils'
import { useFilters } from '@/store'
import dayjs from 'dayjs'
import duration from 'dayjs/plugin/duration'
import {
  PropType,
  computed,
  inject,
  onBeforeMount,
  onBeforeUnmount,
  ref,
  watch,
} from 'vue'
import { EventType } from '../../types'
import AggregateCountItem from './AggregateCountItem.vue'

dayjs.extend(duration)

const store = inject<any>('store')
const emitter = inject<any>('emitter')

const props = defineProps({
  title: {
    type: String,
    required: true,
  },
  event: {
    type: String as PropType<EventType>,
    required: true,
  },
  unique: {
    type: Boolean,
  },
  pieChartData: { type: Boolean, default: false },
})

const locationId = store?.state?.locations?.currentLocation?.id

const filterStore = useFilters()

const isLoading = ref(true)
const count = ref(0)
const previousCount = ref(0)

const getFormattedCount = (count: number, event?: string) => {
  if (event === 'average_time') {
    return dayjs.duration(count, 'seconds').format('mm:ss')
  } else if (event === 'completion_rate') {
    return `${(count * 100).toFixed(2)}%`
  } else if (event === 'optin_conversion_rate') {
    return `${count}%`
  }
  return formatCount(count)
}

const entityId = computed({
  get: () => {
    return filterStore.entityId as string
  },
  set: (value: string) => {
    if (value === 'all') value = undefined
    filterStore.entityId = value
  },
})

const getData = () => {
  isLoading.value = true
  const dateFilters = filterStore.getDateFilters

  filterStore
    .fetchCounts(props.event, {
      locationId,
      current: dateFilters.current,
      previous: dateFilters.previous,
      entityId: entityId.value,
      type: filterStore.type,
      unique: props.unique,
    })
    .then(response => {
      count.value = response.count
      previousCount.value = response.previousCount
    })
    .catch(err => console.error(err))
    .finally(() => {
      isLoading.value = false
    })
}

const updateDataByFilter = () => {
  filterStore.clearCachedCounts(props.event, !!props.unique)
  getData()
}

watch(
  [() => filterStore.type, () => filterStore.advancedFilters],
  () => {
    updateDataByFilter()
  },
  { immediate: true, deep: true }
)

watch(
  () => filterStore.tab,
  () => {
    getData()
  },
  { immediate: true }
)

onBeforeMount(async () => {
  emitter.on('update-analytics-card-data', updateDataByFilter)
})

onBeforeUnmount(() => {
  emitter.off('update-analytics-card-data', updateDataByFilter)
})
</script>
<template>
  <AggregateCountItem
    :title="title"
    :formatter="(c: number) => getFormattedCount(c, event)"
    :count="count"
    :previousCount="previousCount"
    :isLoading="isLoading"
    :muted="pieChartData"
    :currencySymbol="event === 'sale' ? filterStore.currencySymbol : ''"
  />
</template>

<style>
.ui-tag-margin {
  margin-top: 8px;
}
</style>
