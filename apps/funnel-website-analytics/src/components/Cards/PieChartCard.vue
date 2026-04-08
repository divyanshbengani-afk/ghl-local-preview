<script lang="ts" setup>
import { useVueI18n } from '@/plugin/vue-i18n'
import { UICard, UITextLgMedium } from '@platform-ui/ghl-ui'
import { PropType } from 'vue'
import PieCharts from '../ChartsTabs/PieCharts.vue'
import DateWarningTooltip from '../DateWarningTootlip.vue'
const t = useVueI18n()

interface IPieChartData {
  name: string
  value: string
}

defineProps({
  cardName: {
    type: String,
    required: true,
  },
  pieChartData: {
    type: Array as PropType<IPieChartData[]>,
    required: true,
  },
  loading: {
    type: Boolean,
    required: true,
  },
  legendHeader: {
    type: String,
    required: true,
  },
  showTooltip: {
    type: Boolean,
    required: true,
  },
  showLegend: {
    type: Boolean,
    required: true,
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
</script>

<template>
  <UICard>
    <div class="flex items-center justify-between mb-3">
    <div class="flex items-center space-x-2">
      <UITextLgMedium class="text-gray-900"> {{ cardName }} </UITextLgMedium>
      <DateWarningTooltip
        :date="t('statsDataWarningDate')"
        v-if="showTooltip"
      />
      </div>
      <slot name="filters"></slot>
    </div>
    <PieCharts
      :pieChartData="pieChartData"
      :loading="loading"
      :legendHeader="showLegend ? legendHeader : ''"
      :assetType="assetType"
      :showIcon="showIcon"
      :disableSelection="disableSelection"
      :legendTooltipConfig="legendTooltipConfig"
      @legendselect="emit('legendselect', $event)"
    ></PieCharts>
  </UICard>
</template>

<style scoped></style>
