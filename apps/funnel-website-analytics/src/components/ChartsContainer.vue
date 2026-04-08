<script lang="ts" setup>
  import { StatsAdapterFactory } from '@/factory/StatsAdapterFactory'
import { ANALYTICS_TYPE } from '@/helper/const'
import { formatCount } from '@/helper/utils'
import { useVueI18n } from '@/plugin/vue-i18n'
import { useFilters } from '@/store'
import dayjs from 'dayjs'
import duration from 'dayjs/plugin/duration'
import { debounce } from 'lodash'
import { computed, inject, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { EventType } from '../types'
import GeoLocationCard from './Cards/GeoLocationCard.vue'
import PieChartCard from './Cards/PieChartCard.vue'
import SessionAnalyticsCard from './Cards/SessionAnalyticsCard.vue'
import StackedBarCard from './Cards/StackedBarCard.vue'
import TableCard from './Cards/TableCard.vue'
import VideoAnalyticsCard from './Cards/VideoAnalyticsCard.vue'
import AverageTimeSpentSummary from './ChartsTabs/AverageTimeSpentSummary.vue'
import TotalPageViewsCharts from './ChartsTabs/TotalPageViewsCharts.vue'
import DateWarningTooltip from './DateWarningTootlip.vue'
import FunnelSelector from './FunnelSelector.vue'

  dayjs.extend(duration)

  const filterStore = useFilters()
  const store = inject<any>('store')
  const t = useVueI18n()
  const emitter = inject<any>('emitter')

  const isExternalAnalytics = computed(() => filterStore.type === ANALYTICS_TYPE.EXTERNAL_ANALYTICS)
  const showPieChart = () => ['page_view', 'sale', 'total_page_views'].includes(filterStore.tab)
  const showTopUserData = () => ['page_view', 'total_page_views'].includes(filterStore.tab)
  const showStackedBarChart = () => ['page_view'].includes(filterStore.tab) && filterStore.type !== ANALYTICS_TYPE.EXTERNAL_ANALYTICS
  const showPageEngagement = () => ['page_view'].includes(filterStore.tab)
  const showVideoAnalytics = computed(() => {
    if (
      ['webinar'].includes(filterStore.tab) &&
      (!filterStore.entityId || filterStore.entityId === 'all' || filterStore.entityFlags?.ondemand)
    ) {
      return true
    }
    return false
  })
  const showVideoAnalyticsInFunnel = computed(() => {
    return ['page_view'].includes(filterStore.tab) && filterStore.type !== ANALYTICS_TYPE.WEBINAR
  })
  const showSession = computed(() => {
    if (isWebinarAnalyticsEnabled.value && ['recurring_webinar'].includes(filterStore.tab)) {
      return true
    }
    return false
  })

  const isWebinarAnalyticsEnabled = computed(() => {
    return store?.getters?.['featureFlags/getForLocation']?.('funnels.webinarAnalytics') ?? false
  })

  // Update the conversion function to handle country and count parameters
  const convertCountryCodeToName = (item: { count: number; code: string }) => {
    const regionNames = new Intl.DisplayNames(['en'], { type: 'region' })

    try {
      return {
        name: regionNames.of(item.code) || item.code,
        value: item.count,
        code: item.code,
      }
    } catch (e) {
      // Fallback if country code is invalid
      return {
        name: item.code,
        value: item.count,
        code: item.code,
      }
    }
  }

  const convertCityCodesToNames = (
    data: Array<{
      city: string
      count: number
      country: string
      region: string
      regionCode: string
    }>
  ) => {
    return data.map(item => ({
      name: item.city,
      value: item.count,
      countryCode: item.country,
      country: convertCountryCodeToName({ count: item.count, code: item.country })?.name || item.country,
      state: item.region,
      stateCode: item.regionCode,
    }))
  }

  const convertStateCodeToName = (item: { count: number; region: string; regionCode: string; country: string }) => {
    let countryName = item.country
    try {
      const displayNames = new Intl.DisplayNames(['en'], { type: 'region' })
      countryName = displayNames.of(item.country) || item.country
    } catch (e) {
      // Fallback to country code if invalid
    }

    return {
      name: item.region,
      value: item.count,
      code: item.regionCode,
      countryCode: item.country,
      country: countryName,
    }
  }

  // Separate loading states
  const isLoadingUserData = ref(true)
  const isLoadingDeviceSplit = ref(true)
  const isLoadingPieChart = ref(true)
  const isLoadingTrafficSource = ref(true)
  const isLoadingVideoAnalytics = ref(true)
  const isLoadingSession = ref(true)

  // Separate updating flags
  let isUpdatingUserData = false
  let isUpdatingPieChart = false
  let isUpdatingTrafficSource = false
  let isUpdatingVideoAnalytics = false
  let isUpdatingSession = false

  const topBrowsers = ref([])
  const topIps = ref([])
  const geoData = ref({
    country: [],
    city: [],
    state: [],
  })
  const pieChartData = ref([])
  const deviceSplitData = ref([])
  const trafficSourceData = ref({
    xAxis: [],
    yAxis: [],
  })
  const pieChartLegendHeader = ref('')
  // Internal keys for traffic source tabs (not user-facing text)
  const TRAFFIC_TAB_KEYS = {
    CHANNELS: 'channels',
    SOURCES: 'sources',
  } as const
  const activeTrafficKey = ref(TRAFFIC_TAB_KEYS.CHANNELS)
  const uniqueTraffic = ref(false)
  const videoAnalyticsData = ref({})
  const sessionOverviewData = ref({
    current: {},
    previous: {},
  })
  const sessionBreakdownData = ref([])

// Pie chart filter state
const pieChartSelectedEntityId = ref<string | undefined>(undefined)

const showPieChartFilter = computed(() => {
  return !filterStore.entityId || filterStore.entityId === 'all'
})

const countSplitEntityId = computed(() => {
  return showPieChartFilter.value
    ? pieChartSelectedEntityId.value
    : filterStore.entityId
})

const onPieChartFilterChange = (value: string | undefined) => {
  pieChartSelectedEntityId.value = value
  getPieChartData(false)
}

const onPieChartLegendSelect = (name: string) => {
  // Find the item in pieChartData that matches the name
  const selectedItem = pieChartData.value.find(
    (item: any) => item.name === name
  )
  if (selectedItem && selectedItem.id) {
    pieChartSelectedEntityId.value = selectedItem.id
    getPieChartData(false)
  }
}

const escapeHtml = (str: string) =>
  str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

const sanitizeUrl = (url: string) =>
  /^https?:\/\//i.test(url) ? escapeHtml(url) : ''

const formatTime = (seconds: number) => {
  if (!seconds) return '0s'
  return dayjs.duration(seconds, 'seconds').format('mm:ss') + ' ' + t('minutes')
}

const getTooltipFormatter = () => {
  return (params: any) => {
    const dataItem = pieChartData.value.find(
      (item: any) => item.name === params.name
    )

    if (!dataItem) return escapeHtml(params.name)

    const itemData = dataItem as any
    const safeName = escapeHtml(params.name)
    const safeLink = itemData.link ? sanitizeUrl(itemData.link) : ''

    let html = `
      <div style="
        background: #101828;
        border-radius: 8px;
        padding: 10px 12px;
        min-width: 280px;
        color: #FFFFFF;
        font-family: Inter, sans-serif;
        font-weight: 500;
      ">
        <div style="font-weight: 600; font-size: 14px; margin-bottom: 8px;">
          ${safeName}
        </div>
    `

    if (safeLink) {
      html += `
        <a href="${safeLink}" target="_blank" rel="noopener noreferrer" style="
          color: #FFFFFF;
          font-size: 12px;
          text-decoration: none;
          display: flex;
          align-items: center;
          gap: 4px;
          margin-bottom: 8px;
          word-break: break-all;
        ">
          ${safeLink}
          <svg style="width: 12px; height: 12px; flex-shrink: 0;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </a>
      `
    }

    html += `
        <div style="font-size: 12px; font-weight: 500;">
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
            <span style="width: 8px; height: 8px; border-radius: 50%; background: #4ADE80; flex-shrink: 0;"></span>
            <span>${t('averageTimeSpent')}</span>
            <span style="margin-left: auto; font-weight: 600;">${formatTime(
              itemData.averageTimeSpent || 0
            )}</span>
          </div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="width: 8px; height: 8px; border-radius: 50%; background: #4ADE80; flex-shrink: 0;"></span>
            <span>${t('totalSessions')}</span>
            <span style="margin-left: auto; font-weight: 600;">${formatCount(
              itemData.totalSessions || 0
            )}</span>
          </div>
        </div>
      </div>
    `

    return html
  }
}

// Legend tooltip configuration for pie charts
const legendTooltipConfig = computed(() => {
  if (filterStore.tab === 'page_view') {
    return {
      show: true,
      enterable: true,
      confine: false,
      appendToBody: true,
      trigger: 'item',
      position: 'right',
      backgroundColor: 'transparent',
      borderWidth: 0,
      padding: 0,
      formatter: getTooltipFormatter(),
    }
  }
  return null
})

  const getTopUserData = async () => {
    if (isUpdatingUserData || !showTopUserData()) return

    try {
      isUpdatingUserData = true
      const dateFilters = filterStore.getDateFilters
      isLoadingUserData.value = true

      const params: any = {
        eventType: filterStore.tab as EventType,
        locationId: store?.state?.locations?.currentLocation?.id,
        entityId: filterStore.entityId,
        fromDate: dateFilters.current.start,
        toDate: dateFilters.current.end,
        type: filterStore.type,
      }

      const service = StatsAdapterFactory(filterStore.type)
      const topClientData: {
        browsers: any
        ip: any
        countries: any
        cities: any
        regions: any
      } = await service.getTopUserData(params)
      topBrowsers.value = topClientData?.browsers
      topIps.value = topClientData?.ip
      geoData.value = {
        country: topClientData?.countries || [],
        city: topClientData?.cities || [],
        state: topClientData?.regions || [],
      }
    } catch (e) {
      console.error('Failed to get top user data')
    } finally {
      isLoadingUserData.value = false
      isUpdatingUserData = false
    }
  }

  const getPieChartData = async (fetchDeviceSplit = ['page_view', 'total_page_views'].includes(filterStore.tab)) => {
    if (isUpdatingPieChart || !showPieChart()) return

    try {
      isUpdatingPieChart = true
      const dateFilters = filterStore.getDateFilters
      isLoadingPieChart.value = true
      if (fetchDeviceSplit) {
        isLoadingDeviceSplit.value = true
      }

      const params: any = {
        eventType: filterStore.tab as EventType,
        locationId: store?.state?.locations?.currentLocation?.id,
        entityId: filterStore.entityId,
        fromDate: dateFilters.current.start,
        toDate: dateFilters.current.end,
        type: filterStore.type,
      }

      const service = StatsAdapterFactory(filterStore.type)
      if (isExternalAnalytics.value) {
        const countSplitResponse = await service.getEachEntityCount({
          ...params,
          entityId: countSplitEntityId.value,
        })
        pieChartData.value = countSplitResponse?.countSplit?.data
        deviceSplitData.value = countSplitResponse?.deviceSplit?.data
        pieChartLegendHeader.value = countSplitResponse?.countSplit?.entity
      } else {
          const [countSplitResponse, deviceSplitResponse] = await Promise.all([
          service.getEachEntityCount({
            ...params,
            entityId: countSplitEntityId.value,
          }),
          fetchDeviceSplit ? service.getDeviceSplit(params) : Promise.resolve({ deviceSplit: [] }),
        ])
        pieChartData.value = countSplitResponse?.countSplit?.data
        pieChartLegendHeader.value = countSplitResponse?.countSplit?.entity
        if (fetchDeviceSplit) {
          deviceSplitData.value = deviceSplitResponse?.deviceSplit
        }
      }
    } catch (e) {
      console.error('Failed to get pie chart data', e)
      pieChartData.value = []
      deviceSplitData.value = []
      pieChartLegendHeader.value = ''
    } finally {
      isLoadingPieChart.value = false
      isUpdatingPieChart = false
      if (fetchDeviceSplit) {
        isLoadingDeviceSplit.value = false
      }
    }
  }

  const getTrafficSourceData = async () => {
    if (isUpdatingTrafficSource || !showStackedBarChart()) return
    try {
      isUpdatingTrafficSource = true
      const dateFilters = filterStore.getDateFilters
      isLoadingTrafficSource.value = true
      const params: any = {
        eventType: 'traffic_source',
        locationId: store?.state?.locations?.currentLocation?.id,
        entityId: filterStore.entityId,
        fromDate: dateFilters.current.start,
        toDate: dateFilters.current.end,
        type: filterStore.type,
        unique: uniqueTraffic.value,
      }

      const service = StatsAdapterFactory(filterStore.type)
      const trafficSourceDataResponse = await service.getCountStatsGraph(params)
      const yAxis = (uniqueTraffic.value ? trafficSourceDataResponse?.yAxis?.[1] : trafficSourceDataResponse?.yAxis?.[0])?.data || {}
      trafficSourceData.value = {
        xAxis: trafficSourceDataResponse?.xAxis?.data || [],
        yAxis: Object.entries(yAxis).map(([key, value]) => ({
          key: key,
          data: value,
        })),
      }
    } catch (e) {
      console.error('Failed to get traffic source data')
    } finally {
      isLoadingTrafficSource.value = false
      isUpdatingTrafficSource = false
    }
  }

  const getVideoAnalyticsData = async () => {
    if (isUpdatingVideoAnalytics || !isWebinarAnalyticsEnabled.value || (!showVideoAnalytics.value && !showVideoAnalyticsInFunnel.value))
      return

    isUpdatingVideoAnalytics = true
    isLoadingVideoAnalytics.value = true
    const dateFilters = filterStore.getDateFilters
    filterStore
      .fetchCounts('video', {
        locationId: store?.state?.locations?.currentLocation?.id,
        current: dateFilters.current,
        previous: dateFilters.previous,
        entityId: filterStore.entityId,
        type: filterStore.type,
        includeGraphData: true,
      })
      .then(response => {
        videoAnalyticsData.value = {
          current: response?.count,
          previous: response?.previousCount,
        }
      })
      .catch(e => {
        console.error('Failed to get video analytics data', e)
      })
      .finally(() => {
        isLoadingVideoAnalytics.value = false
        isUpdatingVideoAnalytics = false
      })
  }

  const getWebinarSessionData = async params => {
    const service = StatsAdapterFactory(filterStore.type)
    const sessionOverviewData = await service.getWebinarSessionStats(params)
    const sessionAggData = sessionOverviewData.sessionAgg
    sessionOverviewData.sessions = sessionAggData?.filter(item => item.sessionId)?.length

    return {
      sessionOverviewData,
      sessionAggData,
    }
  }

  const getSessionData = async () => {
    if (isUpdatingSession || !showSession.value) return

    try {
      isUpdatingSession = true
      isLoadingSession.value = true
      const dateFilters = filterStore.getDateFilters

      const params: any = {
        eventType: filterStore.tab as EventType,
        locationId: store?.state?.locations?.currentLocation?.id,
        entityId: filterStore.entityId,
        fromDate: dateFilters.current.start,
        toDate: dateFilters.current.end,
        type: filterStore.type,
        sessionBreakdown: true,
      }

      const { sessionOverviewData: currentSessionOverviewData, sessionAggData: currentSessionAggData } = await getWebinarSessionData(params)
      const { sessionOverviewData: previousSessionOverviewData } = await getWebinarSessionData({
        ...params,
        fromDate: dateFilters.previous.start,
        toDate: dateFilters.previous.end,
        sessionBreakdown: false,
      })
      sessionOverviewData.value = {
        current: currentSessionOverviewData,
        previous: previousSessionOverviewData,
      }
      sessionBreakdownData.value = currentSessionAggData
    } catch (e) {
      console.error('Failed to get session data', e)
    } finally {
      isLoadingSession.value = false
      isUpdatingSession = false
    }
  }

  // Update the watch function to check both updating flags
  watch(
    [() => filterStore.start, () => filterStore.end, () => filterStore.tab, () => filterStore.type, () => filterStore.entityId,() => filterStore.advancedFilters,],
    debounce(() => {
      if (!isUpdatingUserData) {
        getTopUserData()
      }
      if (!isUpdatingPieChart) {
        getPieChartData()
      }
      if (!isUpdatingTrafficSource) {
        getTrafficSourceData()
      }
      if (!isUpdatingVideoAnalytics) {
        filterStore.clearCachedCounts('video', false)
        getVideoAnalyticsData()
      }
      if (!isUpdatingSession) {
        getSessionData()
      }
    }, 100),
    { deep: true }
  )

  /**
   * Handler for external analytics filter updates
   * Refetches all chart data when filters change
   */
  const handleFilterUpdate = () => {
    if (!isUpdatingUserData) {
      getTopUserData()
    }
    if (!isUpdatingPieChart) {
      getPieChartData()
    }
    if (!isUpdatingTrafficSource) {
      getTrafficSourceData()
    }
    if (!isUpdatingVideoAnalytics) {
      filterStore.clearCachedCounts('video', false)
      getVideoAnalyticsData()
    }
    if (!isUpdatingSession) {
      getSessionData()
    }
  }

watch(
  () => filterStore.entityId,
  () => {
    if (
      showPieChartFilter.value &&
      (!filterStore.entityId || filterStore.entityId === 'all')
    ) {
      pieChartSelectedEntityId.value = undefined
    }
  },
  { immediate: true }
)

watch(
  () => filterStore.tab,
  () => {
    pieChartSelectedEntityId.value = undefined
  },
  { immediate: true }
)

  onMounted(() => {
    getTopUserData()
    getPieChartData()
    getTrafficSourceData()
    getVideoAnalyticsData()
    getSessionData()
    // Listen for filter updates (including external analytics filters)
    emitter?.on('update-analytics-card-data', handleFilterUpdate)
  })

  onBeforeUnmount(() => {
    emitter?.off('update-analytics-card-data', handleFilterUpdate)
  })

  // Update the computed property
  const formattedGeoData = computed(() => ({
    country: geoData.value.country.map(item => convertCountryCodeToName(item)),
    city: convertCityCodesToNames(geoData.value.city),
    state: geoData.value.state.map(item => convertStateCodeToName(item)),
  }))

  const translatedTabLabel = computed(() => {
    const eventTranslation = t(filterStore.tab)
    if (eventTranslation !== filterStore.tab) {
      return eventTranslation
    }
    const tabNameTranslation = t(filterStore.tabName)
    return tabNameTranslation === filterStore.tabName ? eventTranslation : tabNameTranslation
  })

  const pieChartLegend = computed(() => {
    if (!pieChartLegendHeader.value) {
      return ''
    }
    if (pieChartLegendHeader.value === 'webinar') {
      return t('filters.types.webinars')
    }
    if (pieChartLegendHeader.value === 'website') {
      return t('filters.types.websites')
    }
    if (pieChartLegendHeader.value === 'page') {
      return t('externalAnalytics.pages')
    }
    return t(pieChartLegendHeader.value)
  })

const translatedPageViewsHeader = computed(() => {
  return `${t('pageViewsBy')} ${
    countSplitEntityId.value ? t('step')?.toLowerCase() : pieChartLegend.value?.toLowerCase()
  }`
})
</script>
<template>
  <div class="mt-4">
    <TotalPageViewsCharts class="mb-4" :cardName="translatedTabLabel"></TotalPageViewsCharts>
    <VideoAnalyticsCard
      :show-badge="true"
      v-if="showVideoAnalytics && isWebinarAnalyticsEnabled"
      :videoAnalyticsData="videoAnalyticsData"
      :loading="isLoadingVideoAnalytics"
    />
    <SessionAnalyticsCard
      v-if="showSession"
      class="mb-4"
      :sessionOverviewData="sessionOverviewData"
      :sessionBreakdownData="sessionBreakdownData"
      :loading="isLoadingSession"
    />

    <!-- External Analytics 2-column layout -->
    <template v-if="isExternalAnalytics">
      <!-- Reuse funnel Page Engagement card/summary for External Analytics page views -->
      <TotalPageViewsCharts
        v-if="filterStore.tab === 'total_page_views'"
        class="mb-4"
        :cardName="t('averageTime')"
        eventType="page_engagement"
      >
        <template #summary>
          <AverageTimeSpentSummary />
        </template>
        <template #tooltip>
          <DateWarningTooltip :date="t('statsDataWarningDateExternal')" />
        </template>
      </TotalPageViewsCharts>

      <!-- Row 1: Pie Chart + Top Client IPs -->
      <div class="mb-4 grid grid-cols-2 gap-4">
        <PieChartCard
          v-if="showPieChart()"
          :cardName="translatedTabLabel"
          :pieChartData="pieChartData"
          :loading="isLoadingPieChart"
          :legendHeader="pieChartLegend"
          :showTooltip="false"
          :showLegend="true"
        />
        <TableCard
          v-if="showTopUserData()"
          :header="t('topClientIps')"
          :columnNames="[t('clientIps'), t('requests')]"
          :showProgress="false"
          :tableData="topIps"
          :dataLoading="isLoadingUserData"
          :showHeaderTooltip="false"
        />
      </div>

      <!-- Row 2: Top Browsers + Traffic by Device Type -->
      <div class="mb-4 grid grid-cols-2 gap-4">
        <TableCard
          v-if="showTopUserData()"
          :header="t('topBrowsers')"
          :showIcon="true"
          :columnNames="[t('browsers'), t('users')]"
          :showProgress="true"
          :tableData="topBrowsers"
          :dataLoading="isLoadingUserData"
          :showHeaderTooltip="false"
        />
        <PieChartCard
          v-if="showTopUserData()"
          :cardName="t('trafficByDeviceType')"
          :pieChartData="deviceSplitData"
          :loading="isLoadingDeviceSplit"
          :legendHeader="t('devices')"
          :showTooltip="false"
          :showLegend="true"
        />
      </div>

      <!-- Row 3: GeoLocation Card -->
      <GeoLocationCard
        v-if="showTopUserData()"
        class="mb-4"
        :geo-data="formattedGeoData"
        :dataLoading="isLoadingUserData"
        :showHeaderTooltip="false"
      />
    </template>

    <!-- Default 2-column layout for other modules -->
    <template v-else>
      <TotalPageViewsCharts
        v-if="showPageEngagement() && showTopUserData()"
        class="mb-4"
        :cardName="t('averageTime')"
        eventType="page_engagement"
      >
        <template #summary>
          <AverageTimeSpentSummary />
        </template>
        <template #tooltip>
          <DateWarningTooltip :date="t('statsDataWarningDateGeo')" :unkownTooltip="true" />
        </template>
      </TotalPageViewsCharts>
      <!-- Row 1: Pie Chart + Top Client IPs -->
      <div class="mb-4 grid grid-cols-2 gap-4">
        <PieChartCard
          v-if="showPieChart()"
          :cardName="filterStore.tab === 'page_view' ? translatedPageViewsHeader : translatedTabLabel"
          :pieChartData="pieChartData"
          :loading="isLoadingPieChart"
          :legendHeader="pieChartLegend"
          :showTooltip="false"
          :showLegend="true"
          :disableSelection="!countSplitEntityId"
          :legendTooltipConfig="legendTooltipConfig"
          @legendselect="onPieChartLegendSelect"
        >
          <template #filters>
            <FunnelSelector
              v-if="showPieChartFilter"
              standalone
              :modelValue="pieChartSelectedEntityId"
              @update:modelValue="onPieChartFilterChange"
              customClass="w-48"
            />
          </template>
        </PieChartCard>
        <TableCard
          v-if="showTopUserData()"
          :header="t('topClientIps')"
          :columnNames="[t('clientIps'), t('requests')]"
          :showProgress="false"
          :tableData="topIps"
          :dataLoading="isLoadingUserData"
        />
      </div>
      <!-- Row 2: Top Browsers + Traffic by Device Type -->
      <div class="mb-4 grid grid-cols-2 gap-4">
        <TableCard
          v-if="showTopUserData()"
          :header="t('topBrowsers')"
          :showIcon="true"
          :columnNames="[t('browsers'), t('users')]"
          :showProgress="true"
          :tableData="topBrowsers"
          :dataLoading="isLoadingUserData"
        />
        <PieChartCard
          v-if="showTopUserData()"
          :cardName="t('trafficByDeviceType')"
          :pieChartData="deviceSplitData"
          :loading="isLoadingDeviceSplit"
          :legendHeader="t('devices')"
          :showTooltip="true"
          :showLegend="true"
          :showIcon="true"
        />
      </div>
      <!-- GeoLocation Card -->
      <GeoLocationCard v-if="showTopUserData()" class="mb-4" :geo-data="formattedGeoData" :dataLoading="isLoadingUserData" />
      <StackedBarCard
        v-if="showStackedBarChart()"
        class="w-full mb-4"
        :loading="isLoadingTrafficSource"
        :cardName="t('acquisitionData')"
        :xAxisData="trafficSourceData?.xAxis"
        :yAxisData="trafficSourceData?.yAxis"
        :activeKey="activeTrafficKey"
        :datasets="[
          {
            key: TRAFFIC_TAB_KEYS.CHANNELS,
            label: t('trafficChannel'),
          },
          {
            key: TRAFFIC_TAB_KEYS.SOURCES,
            label: t('trafficSource'),
          },
        ]"
        :yAxisName="t('activeUsers')"
        @update:activeKey="activeTrafficKey = $event"
      >
        <template #tooltip>
          <DateWarningTooltip :date="t('statsDataWarningDateGeo')" />
        </template>
      </StackedBarCard>
      <div class="mb-4">
        <VideoAnalyticsCard
          v-if="isWebinarAnalyticsEnabled && showVideoAnalyticsInFunnel"
          :videoAnalyticsData="videoAnalyticsData"
          :loading="isLoadingVideoAnalytics"
        />
      </div>
    </template>
  </div>
</template>

<style scoped>
  /* Custom scrollbar styles */
  .scrollbar-thin {
    scrollbar-width: thin; /* For Firefox */
    scrollbar-color: #e0e0e0 #f5f5f5; /* Light thumb, very light track */
  }

  .scrollbar-thin::-webkit-scrollbar {
    width: 8px; /* Adjust scrollbar width */
    height: 8px; /* Adjust scrollbar height for horizontal scrollbars */
  }

  .scrollbar-thin::-webkit-scrollbar-track {
    background: #f5f5f5; /* Very light gray track */
    border-radius: 4px; /* Rounded corners */
  }

  .scrollbar-thin::-webkit-scrollbar-thumb {
    background: #e0e0e0; /* Light gray thumb */
    border-radius: 4px; /* Rounded corners */
    transition: background 0.3s ease; /* Smooth transition for hover effect */
  }

  .scrollbar-thin:hover::-webkit-scrollbar-thumb {
    background: #bdbdbd; /* Slightly darker gray on hover */
  }

  .scrollbar-thin:active::-webkit-scrollbar-thumb {
    background: #9e9e9e; /* Darker gray when actively scrolling */
  }
</style>
