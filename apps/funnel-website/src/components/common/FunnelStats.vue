<script lang="ts" setup>
// External Imports
import { useVueI18n } from '@/plugin/vue-i18n'
import { useFunnelStatsHelper } from '@/composition/useFunnelStatsHelper'
import { useFunnelKPIStats } from '@/composition/useFunnelKPIStats'
import type { PerfPeriod } from '@/composition/useFunnelKPIStats'
import {
  RefreshCcw02Icon,
  DownloadCloud02Icon,
  Mail01Icon,
} from '@gohighlevel/ghl-icons/24/outline'
import {
  UIButton,
  UIContentWrap,
  UIDatepicker,
  UITable,
} from '@gohighlevel/ghl-ui'
import { inject, onMounted, ref, watch, computed } from 'vue'
import { useRouter } from 'vue-router'
import { unwrapValue } from '@platform-ui/vue-compat-utils'

// Local components
import ConfirmFunnelStatsDeleteModal from './ConfirmFunnelStatsDeleteModal.vue'
import FunnelKPICards from './FunnelKPICards.vue'
import AISummaryPanel from './AISummaryPanel.vue'
import StatsAlertBanner from './StatsAlertBanner.vue'
import PerformancePeriodSelector from './PerformancePeriodSelector.vue'
import AskAIDrawer from './AskAIDrawer.vue'
import EmailReportModal from './EmailReportModal.vue'
import StatsFlowView from '@/components/funnels_websites/StatsFlowView.vue'

// State
const t = useVueI18n()
const locale = inject<any>('locale')
const router = useRouter()
const funnelId = ref(unwrapValue(router?.currentRoute)?.params?.funnel_id as string ?? '')

// Existing stats helper (step-level table)
const {
  columnsHeading,
  stepStats,
  dateRange,
  deletingStats,
  loading,
  totalPages,
  showDeleteModal,
  onChangeDate,
  isFutureDate,
  initializeData,
  pageChange,
  resetFunnelEvents,
} = useFunnelStatsHelper()

// New KPI composable
const {
  period,
  loading: kpiLoading,
  kpiData,
  aiSummaryText,
  alertText,
  fetchKPIStats,
  setPeriod,
} = useFunnelKPIStats()

// UI state
const statsView = ref<'table' | 'flow'>('table')
const showAskAI = ref(false)
const showEmailModal = ref(false)
const showExportMenu = ref(false)

// Mock step flow data derived from stepStats
const flowSteps = computed(() => {
  if (!stepStats.value?.length) return []
  return stepStats.value.map((row: any, idx: number) => ({
    id: row.stepId ?? String(idx),
    name: row.name ?? `Step ${idx + 1}`,
    url: row.url ?? '',
    views: row.visitors ?? row.views ?? 0,
    optins: row.optins ?? row.submissions ?? 0,
    convRate: row.conversionRate ?? 0,
    dropoffRate: idx === 0 ? 0 : Math.max(0, Math.round((1 - (row.visitors ?? 0) / Math.max(1, stepStats.value[0].visitors ?? 1)) * 100)),
    revenue: row.revenue ?? 0,
  }))
})

// Methods
const onPeriodChange = async (p: PerfPeriod) => {
  setPeriod(p)
  await fetchKPIStats(funnelId.value)
}

const downloadPDF = () => {
  window.print()
}

const toggleExportMenu = () => {
  showExportMenu.value = !showExportMenu.value
}

// Init
onMounted(async () => {
  initializeData()
  await fetchKPIStats(funnelId.value)
})

watch(
  () => dateRange.value,
  () => { initializeData() }
)
</script>

<template>
  <div id="funnel-stats" class="mt-4 flex flex-col gap-5">

    <!-- ── Date & Controls Bar ── -->
    <div class="flex items-center justify-between flex-wrap gap-3">
      <div class="flex items-center gap-2 flex-wrap">
        <UIDatepicker
          id="funnel-stats-date"
          type="daterange"
          :value="dateRange"
          :isDateDisabled="isFutureDate"
          @update:value="onChangeDate"
        />
        <span class="text-xs text-gray-400 hidden md:block">
          {{ t('stats.comparingWith') }}
        </span>
      </div>

      <div class="flex items-center gap-2">
        <!-- Ask AI -->
        <UIButton
          id="funnel-stats-ask-ai-btn"
          type="default"
          size="small"
          class="!border-blue-200 !bg-blue-50 !text-blue-700"
          @click="showAskAI = true"
        >
          <span class="text-sm mr-1 leading-none">✦</span>
          {{ t('ai.askAI') }}
        </UIButton>

        <!-- Export dropdown -->
        <div class="relative">
          <UIButton
            id="funnel-stats-export-btn"
            type="default"
            size="small"
            @click="toggleExportMenu"
          >
            <DownloadCloud02Icon class="w-4 h-4 mr-1.5" />
            {{ t('stats.export') }}
          </UIButton>
          <div
            v-if="showExportMenu"
            class="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-50 min-w-[200px] py-1 overflow-hidden"
            @mouseleave="showExportMenu = false"
          >
            <button
              class="w-full text-left flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
              @click="downloadPDF(); showExportMenu = false"
            >
              <DownloadCloud02Icon class="w-4 h-4 text-gray-500" />
              {{ t('stats.downloadPDF') }}
            </button>
            <button
              class="w-full text-left flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
              @click="showEmailModal = true; showExportMenu = false"
            >
              <Mail01Icon class="w-4 h-4 text-gray-500" />
              <span>{{ t('stats.emailReport') }}</span>
              <span class="ml-auto text-[10px] text-gray-400">{{ t('stats.setFrequency') }}</span>
            </button>
          </div>
        </div>

        <!-- Reset stats -->
        <UIButton
          id="reset-stats"
          type="error"
          size="small"
          @click="showDeleteModal = true"
        >
          <RefreshCcw02Icon class="h-4 w-4 mr-1.5" />
          {{ t('common.reset') }}
        </UIButton>
      </div>
    </div>

    <!-- ── AI Summary ── -->
    <AISummaryPanel
      :summary-text="aiSummaryText"
      :loading="kpiLoading"
      @regenerate="fetchKPIStats(funnelId)"
    />

    <!-- ── KPI Cards ── -->
    <div>
      <div class="flex items-center justify-between mb-3">
        <h3 class="text-sm font-semibold text-gray-700">{{ t('stats.kpiTitle') }}</h3>
        <PerformancePeriodSelector
          :model-value="period"
          @update:model-value="onPeriodChange"
        />
      </div>
      <FunnelKPICards :data="kpiData" :loading="kpiLoading" />
    </div>

    <!-- ── Alert Banner ── -->
    <StatsAlertBanner
      :text="alertText"
      :link-text="t('stats.viewAllFunnels')"
      @link-click="router.push({ name: 'funnels-page-v2' })"
    />

    <!-- ── Step Performance ── -->
    <div>
      <div class="flex items-center justify-between mb-3 flex-wrap gap-2">
        <div>
          <h3 class="text-sm font-semibold text-gray-700">{{ t('stats.stepPerformance') }}</h3>
          <p class="text-xs text-gray-400 mt-0.5">
            <a
              href="https://help.leadconnectorhq.com/support/solutions/articles/155000005699-guide-funnel-website-stats-definitions#Page-Views"
              target="_blank"
              class="underline text-sky-500"
            >{{ t('common.understandStats') }}</a>
          </p>
        </div>

        <!-- Table / Flow toggle -->
        <div class="flex border border-gray-200 rounded-lg overflow-hidden">
          <button
            class="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors"
            :class="statsView === 'table' ? 'bg-gray-900 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'"
            @click="statsView = 'table'"
          >
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/>
            </svg>
            {{ t('stats.tableView') }}
          </button>
          <button
            class="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors border-l border-gray-200"
            :class="statsView === 'flow' ? 'bg-gray-900 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'"
            @click="statsView = 'flow'"
          >
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <circle cx="5" cy="12" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="19" cy="19" r="2"/>
              <line x1="7" y1="12" x2="17" y2="6"/><line x1="7" y1="12" x2="17" y2="18"/>
            </svg>
            {{ t('stats.flowView') }}
          </button>
        </div>
      </div>

      <!-- Table View -->
      <UIContentWrap v-if="statsView === 'table'" :locale="locale">
        <UITable
          id="funnels-stats-table"
          transparent
          :columns="columnsHeading"
          :data="stepStats"
          :loading="loading"
          :pageCount="totalPages"
          :enableTextSearch="false"
          @update:page="pageChange"
        />
      </UIContentWrap>

      <!-- Flow View -->
      <StatsFlowView
        v-else
        :steps="flowSteps"
      />
    </div>

    <!-- ── Modals & Drawers ── -->
    <ConfirmFunnelStatsDeleteModal
      :show="showDeleteModal"
      :loading="deletingStats"
      @closeModal="showDeleteModal = false"
      @onClickReset="resetFunnelEvents"
    />

    <AskAIDrawer
      :is-open="showAskAI"
      context="funnel"
      @close="showAskAI = false"
    />

    <EmailReportModal
      v-model:show="showEmailModal"
      context="funnel"
    />
  </div>
</template>

<style>
#funnel-stats .table-container .n-data-table .n-data-table-td {
  padding: 0;
  font-size: 12px;
  color: black;
}
#funnel-stats .hl-wrapper-container,
#funnel-stats .hl-wrapper-container:not(.full-screen) {
  padding: 0 !important;
}
#funnel-stats .filter-bar--right {
  justify-content: end;
}
#funnel-stats .n-data-table-th {
  color: white;
  padding: 0px !important;
  font-size: 14px;
}
#funnel-stats .n-data-table-th:nth-child(3) {
  background-color: #b2ccff;
  color: #004eeb;
}
#funnel-stats .n-data-table-th:nth-child(4) {
  background-color: #d1e0ff;
  color: #004eeb;
}
#funnel-stats .n-data-table-th:nth-child(5) {
  background-color: #a6f4c5;
  color: #027a48;
}
#funnel-stats .n-data-table-th:nth-child(6) {
  background-color: #99f6e0;
  color: #107569;
}
</style>
