<script setup lang="ts">
import { useFilters } from '@/store'
import dayjs from 'dayjs'
import duration from 'dayjs/plugin/duration'
import { BarChart, LineChart } from 'echarts/charts'
import {
  GridComponent,
  LegendComponent,
  TitleComponent,
  TooltipComponent,
} from 'echarts/components'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { computed, PropType } from 'vue'
import VChart from 'vue-echarts'
import { EventType } from '../types'
import { useVueI18n } from '@/plugin/vue-i18n'

dayjs.extend(duration)

const t = useVueI18n()

use([
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  LineChart,
  BarChart,
  CanvasRenderer,
])

const props = defineProps({
  xAxisData: {
    type: Array<any>,
  },
  yAxisData: {
    type: Array<any>,
  },
  yAxisName: {
    type: String,
  },
  xAxisName: {
    type: String,
  },
  loading: {
    type: Boolean,
    default: true,
  },
  assetType: {
    type: String,
    default: '',
  },
  eventType: {
    type: String as PropType<EventType>,
    required: true,
  },
})

const loaderOptions = {
  color: '#155EEF',
  textColor: '#000',
  lineWidth: 4,
  spinnerRadius: 15,
}

const filterStore = useFilters()

const yAxisFormatter = value => {
  if (props.eventType === 'sale') return `${filterStore.currencySymbol}${value}`
  if (props.eventType === 'optin_conversion_rate') return `${value}%`
  if (
    props.eventType === 'average_time' ||
    props.eventType === 'page_engagement'
  )
    return dayjs.duration(value, 'seconds').format('mm:ss')
  if (props.eventType === 'completion_rate')
    return `${(value * 100).toFixed(2)}%`
  return value?.toLocaleString()
}

const tooltipConfig = () => {
  if (props.eventType === 'page_engagement') {
    return {
      trigger: 'axis',
      backgroundColor: '#101828',
      borderRadius: 8,
      borderWidth: 0,
      padding: [12, 12],
      textStyle: {
        color: '#ffffff',
        fontSize: 12,
        fontWeight: 600,
        fontFamily: 'Inter',
      },
      formatter: function (params) {
        if (params?.length) {
          const value = params[0].value
          const formattedTime = dayjs.duration(value, 'seconds').format('mm:ss')
          return `${formattedTime} ${t('minsSpent')}`
        }
        return ''
      },
    }
  }
  return {
    trigger: 'axis',
    valueFormatter: value => {
      if (props.eventType === 'average_time')
        return dayjs.duration(value, 'seconds').format('mm:ss')
      if (props.eventType === 'completion_rate')
        return `${(value * 100).toFixed(2)}%`
      return value
    },
  }
}

const setChartOptions = computed(() => {
  const legendLabels = props?.yAxisData?.map((item: any) => item?.name)
  const yAxis = props?.yAxisData?.map((series: any) => {
    return {
      name: series?.name,
      type: props.eventType === 'page_engagement' ? 'bar' : 'line',
      stack: series?.name === 'Page Views' ? 'total' : undefined,
      smooth: true,
      data: series?.data,
    }
  })
  const hasXName = !!props.xAxisName
  const hasYName = !!props.yAxisName
  const scale = 0.6
  const gridLeft = hasYName ? Math.round(80 * scale) : '10'
  const rightExtra = 6
  const bottomExtra = 8
  const gridRight = hasYName ? Math.round(16 * scale) + rightExtra : '3%'
  const gridBottom = hasXName ? Math.round(56 * scale) + bottomExtra : '3%'
  const nameExtraGap = 8
  const xNameGap = Math.round(40 * scale) + nameExtraGap
  const xAxisMargin = hasXName ? Math.round(10 * scale) : 10
  const yNameGap = Math.round(64 * scale) + nameExtraGap
  const yAxisMargin = hasYName ? Math.round(6 * scale) : 10
  return {
    tooltip: tooltipConfig(),
    color:
      props.assetType === 'blog'
        ? ['#155EEF', '#528BFF']
        : ['#2970FF', '#EE46BC'],
    legend: {
      data: legendLabels?.length > 1 ? legendLabels : [],
      itemGap: 16,
      itemWidth: 9,
      icon: 'circle',
      right: '0',
      top: 0,
    },
    grid: {
      left: gridLeft,
      right: gridRight,
      bottom: gridBottom,
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      boundaryGap: true,
      data: props.xAxisData,
      ...(hasXName
        ? { name: props.xAxisName, nameLocation: 'middle', nameGap: xNameGap }
        : {}),
      axisLabel: {
        margin: xAxisMargin,
      },
    },
    yAxis: {
      type: 'value',
      ...(hasYName
        ? { name: props.yAxisName, nameLocation: 'middle', nameGap: yNameGap }
        : {}),
      axisLabel: {
        margin: yAxisMargin,
        formatter: function (d) {
          return yAxisFormatter(d)
        },
      },
    },
    series: yAxis,
  }
})
</script>

<template>
  <v-chart
    class="chart"
    :option="setChartOptions"
    autoresize
    :loading="loading"
    :loading-options="loaderOptions"
  />
</template>

<style scoped>
.chart {
  height: 100%;
}
</style>
