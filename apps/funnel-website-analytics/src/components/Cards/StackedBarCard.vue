<script lang="ts" setup>
  import { UICard, UITab, UITabs, UITextLgMedium, UITextSmMedium } from '@platform-ui/ghl-ui';
import { computed } from 'vue';
import StackedBarCharts from '../ChartsTabs/StackedBarCharts.vue';

  const props = defineProps({
    cardName: {
      type: String,
      required: true,
    },
    loading: {
      type: Boolean,
      required: true,
    },
    datasets: {
      type: Array as () => { key: string; label: string }[],
    },
    activeKey: {
      type: String,
    },
    xAxisData: {
      type: Array as () => string[],
      required: true,
    },
    yAxisData: {
      type: Array as () => { key: string; data: any }[] | any[],
      default: () => [],
      required: true,
    },
    yAxisName: {
      type: String,
      required: true,
    },
  })

  defineEmits(['update:activeKey'])

  const activeSeries = computed(() => {
    const activeSeriesData = props.activeKey ? props.yAxisData?.find(s => s.key === props.activeKey)?.data || [] : props.yAxisData || []
    return activeSeriesData
  })
</script>

<template>
  <UICard>
    <div class="flex items-center space-x-2 mb-3">
      <UITextLgMedium class="text-gray-900">{{ cardName }}</UITextLgMedium>
      <slot name="tooltip"></slot>
    </div>
    <div class="w-2/3">
      <UITabs
        :type="'segment'"
        :animated="true"
        :value="activeKey"
        @update:value="$emit('update:activeKey', $event)"
        v-if="datasets?.length > 1"
        size="small"
      >
        <UITab :name="dataset.key" :tab="dataset.label" v-for="dataset in datasets" :key="dataset.key">
          <UITextSmMedium>{{ dataset.label }}</UITextSmMedium>
        </UITab>
      </UITabs>
    </div>
    <StackedBarCharts :loading="loading" :xAxisData="xAxisData" :yAxisData="activeSeries" :yAxisName="yAxisName" />
  </UICard>
</template>
