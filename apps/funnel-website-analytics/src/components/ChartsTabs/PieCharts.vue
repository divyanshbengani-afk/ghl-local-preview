<script lang="ts" setup>
  import { formatCount, getFormattedPercentage } from '@/helper/utils'
import { useVueI18n } from '@/plugin/vue-i18n'
import { GridComponent, LegendComponent, TitleComponent, TooltipComponent } from 'echarts/components'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { computed } from 'vue'
import VChart from 'vue-echarts'

  const t = useVueI18n()

  import { deviceIconImages } from '@/helper/deviceIcon'
import { PieChart } from 'echarts/charts'
import { ref } from 'vue'

  use([TitleComponent, TooltipComponent, LegendComponent, GridComponent, PieChart, CanvasRenderer])

  interface IPieChartData {
    name: string
    value: string
  }

  const props = defineProps({
    pieChartData: {
      type: Array<IPieChartData>,
    },
    loading: {
      type: Boolean,
      default: true,
    },
    legendHeader: {
      type: String,
      default: '',
    },
    assetType: {
      type: String,
      default: '',
    },
    showIcon: {
      type: Boolean,
      default: false,
    },
    disableSelection: {
    type: Boolean,
    default: false,
  },
  legendTooltipConfig: {
    type: Object,
    default: () => null,
  },
})

const emit = defineEmits<{
  (e: 'legendselect', name: string): void
}>()

const chartRef = ref<any>(null)

  const loaderOptions = {
    color: '#155EEF',
    textColor: '#000',
    lineWidth: 4,
    spinnerRadius: 15,
  }

  function generatePieChartShades(count) {
    const baseShades = [
      '#53B1FD',
      '#22CCEE',
      '#8098F9',
      '#A48AFB',
      '#528BFF',
      '#67E3F9',
      '#36BFFA',
      '#7CD4FD',
      '#84CAFF',
      '#84ADFF',
      '#A4BCFD',
      '#C3B5FD',
      '#9B8AFB',
      '#BDB4FE',
      '#F670C7',
      '#FAA7E0',
      '#FD6F8E',
      '#FEA3B4',
      '#717BBC',
      '#B3B8DB',
    ]

    const shades = []

    // Repeat the base shades to meet the count
    for (let i = 0; i < count; i++) {
      shades.push(baseShades[i % baseShades.length])
    }

    return shades
  }

  function generatePieChartShadesBlogs(count) {
    const baseShades = ['#00359e', '#004eeb', '#155eef', '#2970ff', '#528bff', '#84adff', '#b2ccff', '#d1e0ff']

    const shades = []

    // Repeat the base shades to meet the count
    for (let i = 0; i < count; i++) {
      shades.push(baseShades[i % baseShades.length])
    }

    return shades
  }

  const totalCount = computed(() => {
    return props.pieChartData.reduce((acc, item) => acc + Number(item.value), 0)
  })

  const options = computed(() => {
    const colorShades =
      props.assetType === 'blog'
        ? generatePieChartShadesBlogs(props.pieChartData.length)
        : generatePieChartShades(props.pieChartData.length)

    const getLegendConfig = (dataLength: number) => {
      if (dataLength >= 11) {
        return {
          titleTop: '0%',
          legendTop: '10%',
        }
      } else if (dataLength >= 8) {
        return {
          titleTop: '5%',
          legendTop: '15%',
        }
      } else if (dataLength >= 5) {
        return {
          titleTop: '10%',
          legendTop: '20%',
        }
      } else {
        return {
          titleTop: '15%',
          legendTop: '25%',
        }
      }
    }

    const getTooltipConfig = () => {
      if (props.assetType === 'blog') {
        return {
          trigger: 'item',
          backgroundColor: '#000000',
          textStyle: {
            color: '#ffffff',
          },
          formatter: function (params) {
            const capitalizedName = params.name.charAt(0).toUpperCase() + params.name.slice(1)
            return t('charts.seriesValue', {
              name: capitalizedName,
              value: params.value,
            })
          },
        }
      }
      return {
        trigger: 'item',
        backgroundColor: '#101828',
        borderRadius: 8,
        borderWidth: 0,
        arrow: true,
        position: 'top',
        padding: [12, 12],
        textStyle: {
          color: '#ffffff',
          fontSize: 12,
          fontFamily: 'Inter',
        },
        formatter: function (params) {
          const capitalizedName = params.name.charAt(0).toUpperCase() + params.name.slice(1)
          const percentage = getFormattedPercentage(params.value, totalCount.value)
          const formattedValue = formatCount(params.value)
          return `<span style="font-weight: 600;">${capitalizedName}</span><br/><span style="font-weight: 500;">${percentage}% (${formattedValue})</span>`
        },
      }
    }

    const { titleTop, legendTop } = getLegendConfig(props.pieChartData.length)

    return {
      tooltip: getTooltipConfig(),
      legendHoverLink: false,
      title: {
        text: props.legendHeader ? t('listOf') + ' ' + props.legendHeader : '',
        left: '58%',
        top: titleTop,
        textStyle: {
          fontFamily: 'Inter',
          fontWeight: '500',
          fontSize: '14px',
          color: '#344054',
        },
      },
      legend: {
        type: 'scroll',
        orient: 'vertical',
        left: '57%',
        top: legendTop,
        height: 260,
        itemWidth: 0,
        itemHeight: 0,
        formatter: function (name) {
          if (!name) return '{circle|}  '
          const capitalizedName = name.charAt(0).toUpperCase() + name.slice(1)
          const truncatedName = capitalizedName.length > 20 ? `${capitalizedName.slice(0, 20)}...` : capitalizedName
          const item = props.pieChartData.find(item => item.name === name)
          const value = item ? item.value : ''
          const image = props.showIcon && deviceIconImages.find(icon => icon.name === name) ? `{icon_${name}|}` : ''
          return props.assetType === 'blog'
            ? `{circle|}  {nameBlock|${truncatedName}}  ${totalCount.value ? Math.round((Number(value) / totalCount.value) * 100) : 0}%`
            : `{circle|} ${image} {nameBlock|${truncatedName} (${totalCount.value ? getFormattedPercentage(value, totalCount.value) : 0}%)}`
        },
        tooltip: props.legendTooltipConfig,
        textStyle: {
          rich: {
            circle: {
              width: 8,
              height: 8,
              borderRadius: 5,
              backgroundColor: function (params) {
                const index = props.pieChartData.findIndex(item => item.name === params.name)
                return colorShades[index] || '#ccc'
              },
              display: 'inline-block',
              marginRight: 12,
            },
            ...deviceIconImages.reduce(
              (acc, icon) => ({
                ...acc,
                [`icon_${icon.name}`]: {
                  width: 12,
                  height: 12,
                  backgroundColor: {
                    image: icon.icon,
                  },
                  display: 'inline-block',
                  marginRight: 8,
                },
              }),
              {}
            ),
            nameBlock: {
              width: 120,
              display: 'inline-block',
              color: '#000',
              fontWeight: 400,
            },
          },
          fontSize: '14px',
        },
        selectedMode: true,
      },
      series: [
        {
          type: 'pie',
          radius: props.assetType === 'blog' ? ['50%', '80%'] : ['40%', '80%'],
          avoidLabelOverlap: false,
          center: props.assetType === 'blog' ? ['28%', '50%'] : ['28%', '50%'],
          label: {
            show: false,
            position: 'center',
          },
          emphasis: {
            label: {
              show: true,
              fontSize: 10,
              fontWeight: 'bold',
              formatter: function (params) {
                return params.name.charAt(0).toUpperCase() + params.name.slice(1)
              },
            },
          },
          labelLine: {
            show: false,
          },
          itemStyle: {
            normal: {
              color: function (params) {
                return colorShades[params.dataIndex]
              },
            },
          },
          data: props.pieChartData,
        },
      ],
    }
  })

  const onLegendSelectChanged = (params: any) => {
    // Only suppress default behavior if disableSelection is true
    if (props.disableSelection) {
      // Suppress the default legend selection behavior
      if (chartRef.value) {
        chartRef.value.setOption({ animation: false })

        // Re-select what the user unselected
        chartRef.value.dispatchAction({
          type: 'legendSelect',
          name: params.name,
        })

        chartRef.value.setOption({ animation: true })
      }

      // Emit custom event with the selected legend name
      emit('legendselect', params.name)
    }
  }
</script>
<template>
  <div>
    <div class="h-[300px]">
      <v-chart
        ref="chartRef"
        class="w-full h-full"
        :option="options"
        autoresize
        :loading="loading"
        :loading-options="loaderOptions"
        @legendselectchanged="onLegendSelectChanged"
      />
    </div>
  </div>
</template>
