<script lang="ts" setup>
import { useFunnelStatsHelper } from '@/composition/useFunnelStatsHelper'
import { Product } from '@/types/Stats'
import { UITable } from '@gohighlevel/ghl-ui'
import { onMounted } from 'vue'

const { productsColumnHeading, symbol } = useFunnelStatsHelper()

const props = defineProps<{
  products: Product[]
  currencySymbol: string
}>()

onMounted(() => {
  symbol.value = props.currencySymbol
})
</script>

<template>
  <div id="funnel-stats-products">
    <UITable
      id="funnels-stats-products-table"
      transparent
      :columns="productsColumnHeading"
      :data="products"
      :enableTextSearch="false"
    >
      <template #pagination></template>
    </UITable>
  </div>
</template>

<style>
#funnel-stats-products thead {
  visibility: collapse;
}
#funnel-stats-products .hl-wrapper-container,
#funnel-stats-products .hl-wrapper-container:not(.full-screen) {
  padding: 0 !important;
}
#funnel-stats-products .ghl-table-footer {
  display: none;
}
#funnel-stats-products .table-container .ghl-table-container {
  border-radius: 0px;
}
#funnel-stats-products
  .table-container.ghl-transparent-heading
  .ghl-table-container {
  box-shadow: none;
}
#funnel-stats-products .n-data-table-th:nth-child(2) {
  width: 251px;
}
#funnel-stats-products .n-data-table-th:nth-child(4) {
  width: 121px;
}
</style>
