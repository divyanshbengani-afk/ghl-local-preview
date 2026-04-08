<script setup lang="ts">
  import worldMap from '@/assets/world.json'
import { formatCount, getFormattedPercentage } from '@/helper/utils'
import { useVueI18n } from '@/plugin/vue-i18n'
import { Globe02Icon } from '@gohighlevel/ghl-icons/24/outline'
import { UICard, UIProgress, UISelect, UISkeleton, UITextLgMedium, UITextSmMedium } from '@platform-ui/ghl-ui'
import { HLTooltip } from '@platform-ui/highrise'
import { MapChart } from 'echarts/charts'
import { GeoComponent, TitleComponent, TooltipComponent, VisualMapComponent } from 'echarts/components'
import { registerMap, use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { computed, ref } from 'vue'
import VChart from 'vue-echarts'
import DateWarningTooltip from '../DateWarningTootlip.vue'

  use([TitleComponent, TooltipComponent, VisualMapComponent, GeoComponent, MapChart, CanvasRenderer])

  const t = useVueI18n()

  // Register the world map data
  registerMap('world', worldMap as any)

  interface CountryDataItem {
    name: string
    value: number
    code: string
  }

  interface CityDataItem {
    name: string
    value: number
    countryCode: string
    country: string
    state?: string
    stateCode?: string
  }

  interface StateDataItem {
    name: string
    value: number
    countryCode: string
    country: string
    code: string
  }

  type GeoDataItem = CountryDataItem | CityDataItem | StateDataItem

  interface GeoData {
    country: CountryDataItem[]
    city: CityDataItem[]
    state: StateDataItem[]
  }

const props = withDefaults(
  defineProps<{
    geoData: GeoData
    dataLoading?: boolean
    showHeaderTooltip?: boolean
  }>(),
  {
    dataLoading: false,
    showHeaderTooltip: true,
  }
)

  const totalCount = computed(() => {
    return props.geoData[selectedGeoType.value]?.reduce((sum: number, row: GeoDataItem) => sum + Number(row.value), 0) || 0
  })

  const loaderOptions = {
    color: '#155EEF',
    textColor: '#000',
    lineWidth: 4,
    spinnerRadius: 15,
  }

  const geoTypeOptions = computed(() => [
    { label: t('country'), value: 'country' },
    { label: t('state'), value: 'state' },
    { label: t('city'), value: 'city' },
  ])

  const geoTypeMap = {
    country: t('countries'),
    city: t('cities'),
    state: t('regions'),
  }

  const chartSeriesData = (data: GeoData) => {
    const aggregateCountryData = (data: Array<CityDataItem | StateDataItem>) => {
      const chartData = (data as Array<CityDataItem | StateDataItem>).reduce((acc: CountryDataItem[], item) => {
        const country = acc.find(c => c.name === item.country)
        if (country) {
          country.value += Number(item.value) || 0
        } else {
          acc.push({
            name: item.country,
            value: Number(item.value) || 0,
            code: item.countryCode,
          })
        }
        return acc
      }, [])
      return chartData
    }
    switch (selectedGeoType.value) {
      case 'country':
        return data.country
      case 'city':
        return aggregateCountryData(data.city)
      case 'state':
        return aggregateCountryData(data.state)
      default:
        return []
    }
  }

  const chartOptions = computed(() => ({
    tooltip: {
      trigger: 'item',
      formatter: (params: any) =>
        t('charts.visitorTooltip', {
          name: params.name,
          value: params.value || 0,
        }),
    },
    visualMap: {
      show: false,
      min: 0,
      max: 800,
      inRange: {
        color: ['#DBEAFE', '#1D4ED8'],
      },
    },
    geo: {
      map: 'world',
      roam: false,
      selectedMode: false,
      emphasis: {
        focus: 'none',
        itemStyle: {
          areaColor: '#1E40AF',
          opacity: 1,
        },
      },
      blur: {
        itemStyle: {
          areaColor: '#E0E0E0',
        },
      },
      itemStyle: {
        borderColor: '#FFFFFF',
        areaColor: '#E0E0E0',
      },
      left: 0,
      top: 0,
      right: 0,
      bottom: 0,
    },
    series: [
      {
        name: t('charts.visitors'),
        type: 'map',
        geoIndex: 0,
        selectedMode: false,
        data: chartSeriesData(props.geoData),
        emphasis: {
          focus: 'none',
          itemStyle: {
            areaColor: '#1E40AF',
            opacity: 1,
          },
        },
      },
    ],
  }))

  // Add ref for chart instance
  const chartRef = ref<typeof VChart | null>(null)

  const selectedGeoType = ref('country')
  // Method to highlight country on map
  const highlightCountry = (countryName: string) => {
    const chartInstance = chartRef.value?.chart
    if (chartInstance) {
      chartInstance.dispatchAction({
        type: 'highlight',
        seriesIndex: 0,
        name: countryName ?? '',
      })
    }
  }

  // Method to remove highlight
  const removeHighlight = (countryName: string) => {
    const chartInstance = chartRef.value?.chart
    if (chartInstance) {
      chartInstance.dispatchAction({
        type: 'downplay',
        seriesIndex: 0,
        name: countryName ?? '',
      })
    }
  }

  const getGeoItemName = (geoItem: GeoDataItem) => {
    if (selectedGeoType.value === 'country' || selectedGeoType.value === 'state') {
      return geoItem.name || t('unknown')
    }
    if (selectedGeoType.value === 'city') {
      if (!geoItem.name) {
        return t('unknown')
      }
      const shouldShowState = (geoItem as CityDataItem).state && (geoItem as CityDataItem).state !== (geoItem as CityDataItem).country
      return geoItem.name + (shouldShowState ? `, ${(geoItem as CityDataItem).state}` : '') + `, ${(geoItem as CityDataItem).country}`
    }
    return t('unknown')
  }

  const getCountryName = (geoItem: GeoDataItem) => {
    if (selectedGeoType.value === 'country') {
      return geoItem.name
    }
    return (geoItem as CityDataItem).country
  }

  const getCountryCode = (geoItem: GeoDataItem) => {
    if (selectedGeoType.value === 'country') {
      return (geoItem as CountryDataItem).code
    }
    return (geoItem as CityDataItem).countryCode
  }
</script>

<template>
  <UICard class="text-gray-900">
    <div class="flex h-[450px]">
      <div class="w-[70%]">
        <div class="flex items-center space-x-2 mb-3">
          <UITextLgMedium class="text-gray-900">
            {{ t('topVisitsBy') }}
          </UITextLgMedium>
          <UISelect
            :options="geoTypeOptions"
            :value="selectedGeoType"
            @update:value="selectedGeoType = $event"
            id="geo-type-select"
            class="w-40"
          />
          <DateWarningTooltip
            v-if="showHeaderTooltip"
            :date="
              selectedGeoType === 'country'
                ? t('statsDataWarningDate')
                : t('statsDataWarningDateGeo')
            "
          />
        </div>

        <div class="h-[400px]">
          <v-chart
            ref="chartRef"
            class="w-full h-full"
            :option="chartOptions"
            :loading="dataLoading"
            :loading-options="loaderOptions"
            autoresize
          />
        </div>
      </div>
      <div class="w-[30%] pt-2 pl-4">
        <UITextLgMedium class="mb-2">{{ geoTypeMap[selectedGeoType] }}</UITextLgMedium>
        <UITextSmMedium class="text-gray-600 mb-2">
          {{ t('totalNumberOfVisitors') }}
          <span class="font-bold">{{ formatCount(totalCount) }}</span>
        </UITextSmMedium>
        <div v-if="dataLoading">
          <div v-for="(item, index) in 7" :key="index" class="flex" :class="{ 'mt-3': index === 0 }">
            <UISkeleton :width="400" :height="26" class="mr-4 mb-8" round />
          </div>
        </div>
        <div class="space-y-1 h-[390px] overflow-y-auto pr-2" v-if="!dataLoading">
          <div
            v-for="(geoItem, index) in geoData[selectedGeoType]"
            :key="index"
            class="flex items-center cursor-pointer rounded py-1.5"
            @mouseenter="highlightCountry(getCountryName(geoItem))"
            @mouseleave="removeHighlight(getCountryName(geoItem))"
            @focus="highlightCountry(getCountryName(geoItem))"
            @blur="removeHighlight(getCountryName(geoItem))"
          >
            <img
              v-if="(selectedGeoType === 'country' || selectedGeoType === 'state') && getCountryCode(geoItem)"
              :src="`https://flagcdn.com/w160/${getCountryCode(geoItem)?.toLowerCase()}.png`"
              class="w-6 h-6 rounded-full mr-2 flag-border"
              :alt="t('charts.flagAlt', { country: getCountryName(geoItem) })"
            />
            <Globe02Icon
              v-if="(selectedGeoType === 'country' || selectedGeoType === 'state') && !getCountryCode(geoItem)"
              class="w-6 h-6 mr-2 text-gray-700"
            />
            <div class="flex-1">
              <div class="flex justify-between items-center">
                <UITextSmMedium>{{ getGeoItemName(geoItem) }}</UITextSmMedium>
              </div>
              <div class="flex items-center space-x-1 justify-between w-full" id="geo-location-progress">
                <HLTooltip placement="top" variant="dark">
                  <template #trigger>
                    <div class="w-full">
                      <UIProgress
                        :percentage="totalCount > 0 ? ((Number(geoItem.value) / totalCount) * 100).toFixed(2) : 0"
                        :type="'line'"
                        :processing="false"
                        :height="6"
                        :strokeWidth="3"
                        class="flex-1"
                        :showIndicator="false"
                      />
                    </div>
                  </template>
                  <UITextSmMedium class="font-semibold">
                    {{ `${getFormattedPercentage(geoItem.value, totalCount)}%` }}
                  </UITextSmMedium>
                </HLTooltip>
                <UITextSmMedium class="ml-2 min-w-[50px]">
                  {{ formatCount(geoItem.value) }}
                </UITextSmMedium>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </UICard>
</template>

<style scoped>
  .cursor-pointer {
    cursor: pointer;
  }
  .flag-border {
    border: 0.5px solid black;
  }
  #geo-location-progress :deep(.hr-progress-text) {
    display: none !important;
  }
</style>
