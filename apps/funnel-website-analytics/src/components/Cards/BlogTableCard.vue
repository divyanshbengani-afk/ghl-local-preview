<script setup>
import { formatCount } from '@/helper/utils'
import { useVueI18n } from '@/plugin/vue-i18n'
import { InfoCircleIcon, User01Icon } from '@gohighlevel/ghl-icons/24/outline'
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
})

const totalCount = computed(() => {
  if (!props.showProgress) return 0
  return props.tableData.reduce((sum, row) => sum + Number(row.count), 0)
})

const getFormattedName = row => {
  return row?.name || t('unknown')
}

const calculatePercentage = row => {
  if (!props.showProgress) return 0
  return ((Number(row.count) / totalCount.value) * 100).toFixed(2)
}
</script>

<template>
  <UICard>
    <div class="flex items-center space-x-2 mb-3">
      <UITextLgMedium class="text-gray-900"> {{ header }} </UITextLgMedium>

      <!-- Tooltip placed next to the text with space -->
      <HLTooltip placement="top" variant="dark">
        <template #trigger>
          <InfoCircleIcon class="w-5 h-5 text-[#F79009]" />
        </template>
        {{ t('statsDataWarning', [t('statsDataWarningDate')]) }}
      </HLTooltip>
    </div>

    <div class="w-full mx-auto">
      <div class="divide-y divide-gray-200">
        <!-- Table Header -->
        <div
          v-if="columnNames.length > 0"
          class="grid grid-cols-2 font-semibold py-2 mb-1"
          style="grid-template-columns: 30% 70%"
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
            class="flex"
            :class="{ 'mt-3': index === 0 }"
          >
            <UISkeleton :width="100" :height="26" class="mr-4 mb-8" round />
            <UISkeleton :width="230" :height="26" class="mb-8" round />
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
            style="grid-template-columns: 30% 70%"
          >
            <div class="text-left flex items-center space-x-2 max-w-[300px]">
              <div
                v-if="showIcon"
                class="bg-gray-100 rounded-full w-6 h-6"
                :class="{ 'p-1': !row?.image }"
              >
                <img
                  v-if="row.image"
                  :src="row.image"
                  :alt="getFormattedName(row)"
                  class="rounded-full w-6 h-6"
                />
                <User01Icon v-else class="w-4 h-4 text-gray-700" />
              </div>
              <HLTooltip v-if="getFormattedName(row).length > 30" placement="top" variant="dark">
                <template #trigger>
                  <div class="max-w-[300px]">
                    <UITextMdMedium class="truncate !text-[14px] !font-normal">
                      {{
                        getFormattedName(row).length > 50
                          ? getFormattedName(row).substring(0, 50) + '...'
                          : getFormattedName(row)
                      }}
                    </UITextMdMedium>
                  </div>
                </template>
                {{ getFormattedName(row) }}
              </HLTooltip>

              <UITextMdMedium v-else class="!text-[14px] !font-normal">
                {{ getFormattedName(row) }}
              </UITextMdMedium>
            </div>
            <div class="flex items-center space-x-2 justify-between w-full">
              <UIProgress
                v-if="showProgress"
                :percentage="calculatePercentage(row)"
                :type="line"
                :indicatorPlacement="'inside'"
                :indicatorTextColor="
                  calculatePercentage(row) >= 3 ? 'white' : 'black'
                "
                :showIndicator="false"
                :height="16"
                :strokeWidth="3"
              />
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

<style scoped></style>
