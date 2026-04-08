<script lang="ts" setup>
  import AggregateCountItem from '@/components/Cards/AggregateCountItem.vue'
  import { useVueI18n } from '@/plugin/vue-i18n'
  import { useFilters } from '@/store'
  import dayjs from 'dayjs'
  import { computed, inject, onBeforeMount, onBeforeUnmount, ref, watch } from 'vue'
  const filterStore = useFilters()
  const t = useVueI18n()
  const count = ref<{ averageTimeSpent: number; quickDropoffRate: number }>({
    averageTimeSpent: 0,
    quickDropoffRate: 0,
  })
  const previousCount = ref<{
    averageTimeSpent: number
    quickDropoffRate: number
  }>({
    averageTimeSpent: 0,
    quickDropoffRate: 0,
  })
  const isLoading = ref(false)
  const entityId = computed({
    get: () => {
      return filterStore.entityId as string
    },
    set: (value: string) => {
      if (value === 'all') value = undefined
      filterStore.entityId = value
    },
  })
  const store = inject<any>('store')
  const locationId = store?.state?.locations?.currentLocation?.id
  const emitter = inject<any>('emitter')
  const getData = () => {
    isLoading.value = true
    const dateFilters = filterStore.getDateFilters

    filterStore
      .fetchCounts('page_engagement', {
        locationId,
        current: dateFilters.current,
        previous: dateFilters.previous,
        entityId: entityId.value,
        type: filterStore.type,
        unique: false,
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
    filterStore.clearCachedCounts('page_engagement', false)
    getData()
  }

  const formatAverageTimeSpent = (count: number) => {
    return `${dayjs.duration(count || 0, 'seconds').format('mm:ss')} ${t('minutes')}`
  }

  const formatquickDropoffRate = (count: number) => {
    return `${parseFloat((count || 0).toFixed(1))}%`
  }

  watch(
    () => [filterStore.type, filterStore.advancedFilters],
    () => {
      updateDataByFilter()
    },
    { deep: true }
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
  <div class="relative mt-[48px]">
    <div class="grid grid-cols-2 items-center mt-[-30px]">
      <AggregateCountItem
        class="px-2 py-4"
        :title="t('averageTime')"
        :count="count.averageTimeSpent"
        :previousCount="previousCount.averageTimeSpent"
        :isLoading="isLoading"
        :formatter="formatAverageTimeSpent"
      ></AggregateCountItem>
      <AggregateCountItem
        :title="t('quickDropoffRate')"
        :count="count.quickDropoffRate"
        :previousCount="previousCount.quickDropoffRate"
        :isLoading="isLoading"
        :formatter="formatquickDropoffRate"
        :reverseDiff="true"
      ></AggregateCountItem>
    </div>
  </div>
</template>
<style scoped></style>
