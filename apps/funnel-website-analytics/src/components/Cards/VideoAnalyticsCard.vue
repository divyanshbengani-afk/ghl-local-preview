<script lang="ts" setup>
import { useVueI18n } from '@/plugin/vue-i18n'
import { UICard, UITag, UITextLgMedium } from '@platform-ui/ghl-ui'
import dayjs from 'dayjs'
import duration from 'dayjs/plugin/duration'
import { computed, PropType } from 'vue'
import ChartComponent from '../ChartComponent.vue'
import AggregateCountItem from './AggregateCountItem.vue'

const t = useVueI18n()

dayjs.extend(duration)

const props = defineProps({
  videoAnalyticsData: {
    type: Object as PropType<Record<string, any>>, // supports {current, previous} or flat object
    required: true,
  },
  loading: {
    type: Boolean,
    required: true,
  },
  showBadge: {
    type: Boolean,
    default: false,
  },
})

const xAxisData = computed(() => {
  return (
    (props.videoAnalyticsData as any)?.current?.graphData?.xAxis || []
  ).map((item: any) => `${item}%`)
})

const yAxisData = computed(() => {
  return [
    {
      name: '',
      data: (props.videoAnalyticsData as any)?.current?.graphData?.yAxis || [],
    },
  ]
})

const getStat = (key: string): number => {
  const d: any = props.videoAnalyticsData || {}
  if (d?.current && typeof d.current === 'object') return d.current?.[key] ?? 0
  return d?.[key] ?? 0
}

const getPrev = (key: string): number => {
  const d: any = props.videoAnalyticsData || {}
  return d?.previous?.[key] ?? 0
}

const formatPercent = (val: number) => {
  if (val == null) return '-'
  return `${val}%`
}
</script>
<template>
  <UICard class="mb-4">
    <div class="flex items-center space-x-2 mb-3">
      <UITextLgMedium class="text-gray-900">
        {{ t('videoAnalytics') }}
      </UITextLgMedium>
      <UITag
        v-if="showBadge"
        :closable="false"
        size="small"
        :round="true"
        :bordered="false"
      >
        {{ t('onlyOnDemand') }}
      </UITag>
    </div>

    <div class="grid grid-cols-2 gap-4 mb-4">
      <div class="border border-gray-200 rounded-lg p-4">
        <AggregateCountItem
          :title="t('averageTime')"
          :isLoading="loading"
          :count="getStat('averageTime')"
          :previousCount="getPrev('averageTime')"
          :formatter="formatPercent"
        />
      </div>
      <div class="border border-gray-200 rounded-lg p-4">
        <AggregateCountItem
          :title="t('dropOffSpike')"
          :isLoading="loading"
          :count="getStat('dropOffSpike')"
          :previousCount="getPrev('dropOffSpike')"
          :formatter="formatPercent"
        />
      </div>
    </div>

    <div class="grid grid-cols-3 gap-4">
      <div class="border border-gray-200 rounded-lg p-4">
        <AggregateCountItem
          :title="t('videoPlay')"
          :isLoading="loading"
          :count="getStat('videoPlay')"
          :previousCount="getPrev('videoPlay')"
        />
      </div>
      <div class="border border-gray-200 rounded-lg p-4">
        <AggregateCountItem
          :title="t('videoPauses')"
          :isLoading="loading"
          :count="getStat('videoPauses')"
          :previousCount="getPrev('videoPauses')"
        />
      </div>
      <div class="border border-gray-200 rounded-lg p-4">
        <AggregateCountItem
          :title="t('completion')"
          :isLoading="loading"
          :count="getStat('completion')"
          :previousCount="getPrev('completion')"
          :formatter="formatPercent"
        />
      </div>
    </div>
  </UICard>
  <UICard>
    <div class="flex items-center space-x-2 mb-3">
      <UITextLgMedium class="text-gray-900">
        {{ t('videoEngagement') }}
      </UITextLgMedium>
    </div>
    <div class="h-[300px]">
      <ChartComponent
        :x-axis-data="xAxisData"
        :y-axis-data="yAxisData"
        :loading="loading"
        assetType="video"
        :x-axis-name="t('videoProgress')"
        :y-axis-name="t('numOfUsers')"
      />
    </div>
  </UICard>
</template>
