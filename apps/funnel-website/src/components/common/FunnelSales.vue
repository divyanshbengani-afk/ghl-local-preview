<script lang="ts" setup>
import { useFunnelSalesHelper } from '@/composition/useFunnelSalesHelper'
import { useVueI18n } from '@/plugin/vue-i18n'
import { Download01Icon } from '@gohighlevel/ghl-icons/24/outline'
import {
  UIButton,
  UIContentWrap,
  UIDatepicker,
  UITable,
  UITag,
} from '@gohighlevel/ghl-ui'
import { inject, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
const t = useVueI18n()

const {
  orderData,
  dateRange,
  funnel,
  totalPages,
  loading,
  columnsHeading,
  csvDownloading,
  loadOrders,
  fetchProductDetails,
  pageChange,
  downloadToCsv,
} = useFunnelSalesHelper()

const locale = inject<any>('locale')
const router = useRouter()

onMounted(() => {
  loadOrders()
  fetchProductDetails()
})
watch(
  () => dateRange.value,
  () => {
    loadOrders()
  }
)

const handleOrderLinkClick = () => {
  router.push({
    name: 'orders-v2-new',
  })
}
</script>
<template>
  <div class="m-3" id="funnel-sales-list">
    <div class="flex justify-between items-center flex-wrap">
      <div class="w-3/5 mb-4">
        <UITag
          v-if="funnel?.orderFormVersion === 2"
          type="info"
          class="whitespace-pre-line"
        >
          <ul class="list-disc p-3 h-full">
            <li>
              {{ t('common.salesPageInfo1.text') }}
              <a @click="handleOrderLinkClick">{{
                t('common.salesPageInfo1.link')
              }}</a>
            </li>
            <li>{{ t('common.salesPageInfo2') }}</li>
          </ul>
        </UITag>
      </div>
      <div class="flex mb-4">
        <UIDatepicker
          id="funnel-sales-date"
          type="daterange"
          class="mr-2"
          :value="dateRange"
          @update:value="val => (dateRange = val)"
        />
        <UIButton
          id="download-csv"
          :loading="csvDownloading"
          @click="downloadToCsv"
          ><Download01Icon class="h-5 w-5"
        /></UIButton>
      </div>
    </div>
    <UIContentWrap class="p-0 text-black" :locale="locale">
      <UITable
        id="funnels-sales-table"
        transparent
        :columns="columnsHeading"
        :data="orderData"
        :enableTextSearch="false"
        :pageCount="totalPages"
        :loading="loading"
        @update:page="pageChange"
      >
      </UITable>
    </UIContentWrap>
  </div>
</template>
<style>
#funnel-sales-list .n-tag {
  height: 100%;
}
#funnel-sales-list .ghl-table-container {
  margin-top: 30px;
}
#funnel-sales-list .table-container .n-data-table .n-data-table-td {
  padding: 10px 15px !important;
}
#funnel-sales-list .table-container table thead tr th,
.table-container .n-data-table .n-data-table-th {
  padding: 12px 15px !important;
}
</style>
