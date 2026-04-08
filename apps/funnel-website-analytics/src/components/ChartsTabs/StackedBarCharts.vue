<script lang="ts" setup>
import { useVueI18n } from '@/plugin/vue-i18n'
import { BarChart } from 'echarts/charts'
import {
  GridComponent,
  LegendComponent,
  TitleComponent,
  TooltipComponent,
} from 'echarts/components'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { computed } from 'vue'
import VChart from 'vue-echarts'

use([
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  BarChart,
  CanvasRenderer,
])

const t = useVueI18n()

const baseColors = [
  '#875BF7',
  '#A48AFB',
  '#6172F3',
  '#8098F9',
  '#2970FF',
  '#528BFF',
  '#0BA5EC',
  '#36BFFA',
  '#06AED4',
  '#22CCEE',
]

interface SeriesItem {
  name: string
  data: number[]
}

const props = defineProps({
  xAxisData: {
    type: Array as () => string[],
    required: true,
  },
  yAxisData: {
    type: Array as () => SeriesItem[],
    required: true,
  },
  yAxisName: {
    type: String,
    required: true,
  },
  loading: {
    type: Boolean,
    required: true,
  },
})

const loaderOptions = {
  color: '#155EEF',
  textColor: '#000',
  lineWidth: 4,
  spinnerRadius: 15,
}

const options = computed(() => {
  return {
    color: (props.yAxisData || []).map(
      (_, idx) => baseColors[idx % baseColors.length]
    ),
    tooltip: {
      trigger: 'item',
      backgroundColor: '#000000',
      textStyle: { color: '#FFFFFF' },
      position: 'top',
      formatter: (params: any) => {
        const value = Number(params?.value || 0)
        return t('charts.seriesValue', {
          name: params.seriesName,
          value,
        })
      },
    },
    legend: {
      data: (props.yAxisData || []).map(s => s.name),
      bottom: 0,
      icon: 'circle',
      itemWidth: 8,
      itemHeight: 8,
      itemGap: 12,
      itemStyle: {
        borderColor: 'transparent',
        borderWidth: 0,
      },
    },
    grid: {
      left: 56,
      right: '2%',
      bottom: 72,
      top: 72,
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: props.xAxisData,
    },
    yAxis: {
      type: 'value',
      name: props.yAxisName,
      nameLocation: 'middle',
      nameGap: 56,
      axisLabel: {
        margin: 16,
      },
      splitLine: {
        lineStyle: {
          color: '#E5E7EB',
        },
      },
    },
    series: (props.yAxisData || []).map(s => ({
      name: s.name,
      type: 'bar',
      stack: 'total',
      itemStyle: {
        borderColor: '#E6E6E6',
        borderWidth: 0.5,
      },
      emphasis: { focus: 'series' },
      data: s.data,
    })),
  }
})
</script>

<template>
  <div class="h-[350px]">
    <v-chart
      class="w-full h-full"
      :option="options"
      autoresize
      :loading="loading"
      :loading-options="loaderOptions"
    />
  </div>
</template>
