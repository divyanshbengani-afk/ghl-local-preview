<script lang="ts" setup>
import { useFunnelStatsHelper } from '@/composition/useFunnelStatsHelper'
import { PageStat } from '@/types/Stats'
import { UITable } from '@gohighlevel/ghl-ui'
import { onMounted } from 'vue'

const { stepColumnsHeading, symbol } = useFunnelStatsHelper()

const props = defineProps<{
  pageStats: PageStat[]
  currencySymbol: string
}>()

onMounted(() => {
  symbol.value = props.currencySymbol
})
</script>

<template>
  <div id="funnel-stats-details">
    <UITable
      id="funnels-stat-details-table"
      transparent
      :columns="stepColumnsHeading"
      :data="pageStats"
      :enableTextSearch="false"
    >
      <template #pagination></template>
    </UITable>
  </div>
</template>

<style>
#funnel-stats-details thead {
  visibility: collapse;
}
#funnel-stats-details .hl-wrapper-container,
#funnel-stats-details .hl-wrapper-container:not(.full-screen) {
  padding: 0 !important;
}
#funnel-stats-details .ghl-table-footer {
  display: none;
}
#funnel-stats-details .table-container .ghl-table-container {
  border-radius: 0px;
}
#funnel-stats-details
  .table-container.ghl-transparent-heading
  .ghl-table-container {
  box-shadow: none;
}
#funnel-stats-details .n-data-table-th:nth-child(2) {
  width: 200px;
}
#funnel-stats-details .n-data-table-th:nth-child(4) {
  width: 121px;
}
</style>
