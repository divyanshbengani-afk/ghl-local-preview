<script lang="ts" setup>
import AnalyticsFilters from '@/components/AnalyticsFilters.vue'
import { useCurrency } from '@/composition/useCurrency'
import { ANALYTICS_TYPE } from '@/helper/const'
import { useVueI18n } from '@/plugin/vue-i18n'
import { useFilters } from '@/store'
import { UIHeader } from '@platform-ui/ghl-ui'
import BlogStats from './BlogStats.vue'
import AnalyticsTabs from './Cards/AnalyticsTabs.vue'
import ChartsContainer from './ChartsContainer.vue'
import TableComponent from './TableComponent.vue'

const t = useVueI18n()
const filterStore = useFilters()

const getCurrency = async () => {
  const currency = await useCurrency()
  filterStore.currencySymbol = currency.symbol
}

getCurrency()

const showTabs = () => {
  switch (filterStore.type) {
    case ANALYTICS_TYPE.QR_CODE:
      return false
    default:
      return true
  }
}

const showTable = () => {
  switch (filterStore.type) {
    case ANALYTICS_TYPE.QR_CODE:
    case ANALYTICS_TYPE.FORM:
      if (filterStore.entityId) return false
      return true
    case ANALYTICS_TYPE.SURVEY:
      return true
    case ANALYTICS_TYPE.EXTERNAL_ANALYTICS:
      // Show table for form-related tabs in external analytics
      return ['total_form_views', 'responses', 'completion_rate'].includes(
        filterStore.tab
      )
    default:
      return false
  }
}

const showBlogStats = () => {
  return filterStore.type === ANALYTICS_TYPE.BLOG
}
</script>
<template>
  <UIHeader
    id="analytics-header"
    :title="t('common.analytics')"
    :description="t('analyticsDescription')"
  />
  <AnalyticsFilters></AnalyticsFilters>
  <AnalyticsTabs
    v-if="showTabs() && !showBlogStats()"
    class="mt-4"
  ></AnalyticsTabs>
  <BlogStats v-if="showBlogStats()"></BlogStats>
  <ChartsContainer v-else> </ChartsContainer>
  <TableComponent v-if="showTable()"></TableComponent>
</template>
