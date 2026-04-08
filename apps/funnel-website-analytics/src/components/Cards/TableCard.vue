<script setup>
import { getBrowserIcon } from '@/helper/browserIcons'
import {
  formatBrowserName,
  formatCount,
  getFormattedPercentage,
} from '@/helper/utils'
import { useVueI18n } from '@/plugin/vue-i18n'
import { Globe02Icon } from '@gohighlevel/ghl-icons/24/outline'
import {
  UICard,
  UIProgress,
  UISkeleton,
  UITextLgMedium,
  UITextMdMedium,
  UITextSmMedium,
} from '@platform-ui/ghl-ui'
import { HLTooltip } from '@platform-ui/highrise'
import { computed } from 'vue'
import DateWarningTooltip from '../DateWarningTootlip.vue'

const t = useVueI18n()

const props = defineProps({
  header: {
    type: String,
  },
  columnNames: {
    type: Array,
  },
  tableData: {
    type: Array,
    default: () => [],
  },
  showProgress: {
    type: Boolean,
    default: false,
  },
  dataLoading: {
    type: Boolean,
    default: false,
  },
  showIcon: {
    type: Boolean,
    default: false,
  },
  showHeaderTooltip: {
    type: Boolean,
    default: true,
  },
})

const totalCount = computed(() => {
  if (!props.showProgress) return 0
  return props.tableData.reduce((sum, row) => sum + Number(row.count), 0)
})

const getFormattedName = row => {
  if (row?.name) {
    const formattedName = formatBrowserName(row.name)
    return formattedName === 'Safari iOS'
      ? t('helper.safariIos')
      : formattedName
  }
  return row?.name || row?.ipAddress || t('unknown')
}
</script>

<template>
  <UICard>
    <div class="flex items-center space-x-2 mb-3">
      <UITextLgMedium class="text-gray-900">
        {{ header }}
      </UITextLgMedium>

      <!-- Tooltip placed next to the text with space -->
      <DateWarningTooltip v-if="showHeaderTooltip" :date="t('statsDataWarningDate')" />
    </div>

    <div class="w-full mx-auto">
      <div class="divide-y divide-gray-200">
        <!-- Table Header -->
        <div
          class="grid grid-cols-2 font-semibold py-2 mb-1"
          :style="{ gridTemplateColumns: showProgress ? '35% 65%' : '70% 30%' }"
        >
          <div
            v-for="(column, index) in props.columnNames"
            :key="index"
            class="text-left"
          >
            <UITextSmMedium> {{ column }} </UITextSmMedium>
          </div>
        </div>

        <div v-if="dataLoading">
          <div
            v-for="(item, index) in 5"
            :key="index"
            class="grid grid-cols-2 py-3"
            :style="{
              gridTemplateColumns: showProgress ? '35% 65%' : '70% 30%',
            }"
          >
            <UISkeleton width="90%" :height="26" round />
            <UISkeleton width="90%" :height="26" round />
          </div>
        </div>

        <!-- Custom Scrollbar -->
        <div
          v-if="!dataLoading"
          class="max-h-72 overflow-y-auto divide-y divide-gray-200 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 hover:scrollbar-thumb-gray-400 text-gray-900"
        >
          <div
            v-for="(row, index) in tableData"
            :key="index"
            class="grid grid-cols-2 py-3"
            :style="{
              gridTemplateColumns: showProgress ? '35% 65%' : '70% 30%',
            }"
          >
            <div class="text-left flex items-center space-x-2 min-w-0">
              <div v-if="showIcon" class="flex-shrink-0">
                <img
                  v-if="getBrowserIcon(row.name)"
                  :src="getBrowserIcon(row.name)"
                  alt=""
                  @error="e => (e.target.style.display = 'none')"
                  class="w-6 h-6"
                />
                <Globe02Icon v-else class="w-6 h-6 text-gray-700" />
              </div>
              <HLTooltip
                v-if="getFormattedName(row).length > (showProgress ? 13 : 30)"
                class="flex-1 min-w-0"
                placement="top"
                variant="dark"
              >
                <template #trigger>
                  <div class="w-full min-w-0">
                    <UITextMdMedium class="truncate">
                      {{ getFormattedName(row) }}
                    </UITextMdMedium>
                  </div>
                </template>
                {{ getFormattedName(row) }}
              </HLTooltip>

              <UITextMdMedium v-else class="flex-1 min-w-0 truncate">
                {{ getFormattedName(row) }}
              </UITextMdMedium>
            </div>
            <div class="flex items-center space-x-2 justify-between w-full">
              <HLTooltip v-if="showProgress" placement="top" variant="dark">
                <template #trigger>
                  <div class="w-full" id="table-progress">
                    <UIProgress
                      :percentage="
                        totalCount > 0
                          ? ((Number(row.count) / totalCount) * 100).toFixed(2)
                          : 0
                      "
                      :type="line"
                      :showIndicator="false"
                      :height="10"
                      :strokeWidth="3"
                    />
                  </div>
                </template>
                <UITextSmMedium class="font-semibold">
                  {{ `${getFormattedPercentage(row.count, totalCount)}%` }}
                </UITextSmMedium>
              </HLTooltip>
              <div class="text-right ml-2 pr-2 mr-2 min-w-[50px]">
                <UITextMdMedium>{{ formatCount(row.count) }}</UITextMdMedium>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </UICard>
</template>

<style scoped>
#table-progress :deep(.hr-progress-text) {
  display: none !important;
}
</style>
