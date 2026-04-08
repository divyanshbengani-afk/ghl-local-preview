<script lang="ts" setup>
import { formatCount } from '@/helper/utils'
import { useVueI18n } from '@/plugin/vue-i18n'
import {
  ArrowNarrowDownIcon,
  ArrowNarrowUpIcon,
} from '@gohighlevel/ghl-icons/24/outline'
import {
  UITag,
  UITextLgMedium,
  UITextMdNormal,
} from '@platform-ui/ghl-ui'
import { HLTooltip } from '@platform-ui/highrise'
import { PropType, computed } from 'vue'
import { getDiff, upOrDown } from '../../helper/utils'

const props = defineProps({
  title: { type: String, required: true },
  isLoading: { type: Boolean, default: false },
  currencySymbol: { type: String, default: '' },
  count: { type: Number as PropType<number>, required: true },
  previousCount: { type: Number as PropType<number>, required: false },
  formatter: { type: Function, default: formatCount },
  muted: { type: Boolean, default: false },
  reverseDiff: { type: Boolean, default: false },
})

const t = useVueI18n()

const diff = computed(() => {
  if (!props.previousCount) return 0
  return getDiff(props.count, props.previousCount)
})
</script>
<template>
  <div class="funnel-analytics-card">
    <div class="h-100" :class="{ 'text-gray-700': muted }">
      <div>
        <UITextMdNormal>{{ title }}</UITextMdNormal>
      </div>
      <div class="flex items-center gap-3">
        <div v-if="isLoading" class="mt-1">
          <div class="h-6 w-24 bg-gray-200 animate-pulse rounded"></div>
        </div>
        <div v-else class="h-100 flex items-center gap-1">
          <div>
            <UITextLgMedium
              class="card-main-text mt-2"
              :class="{ 'text-gray-700': muted, 'text-gray-900': !muted }"
            >
              <span v-if="currencySymbol">{{ currencySymbol }}</span>
              {{ formatter(count) }}
            </UITextLgMedium>
          </div>
          <HLTooltip
            v-if="typeof diff === 'number' && !isNaN(diff) && previousCount"
            placement="top"
            variant="dark"
          >
            <template #trigger>
              <div class="ui-tag-margin">
                <UITag
                  v-if="typeof diff === 'number' && !isNaN(diff) && diff !== 0"
                  :type="
                    reverseDiff
                      ? upOrDown(diff)
                        ? 'error'
                        : 'success'
                      : upOrDown(diff)
                      ? 'success'
                      : 'error'
                  "
                  :closable="false"
                  size="small"
                  :round="true"
                  :bordered="false"
                >
                  <div class="flex items-center">
                    <ArrowNarrowUpIcon
                      v-if="upOrDown(diff)"
                      class="h-3 w-3 mr-1"
                    ></ArrowNarrowUpIcon>
                    <ArrowNarrowDownIcon
                      v-else
                      class="h-3 w-3 mr-1"
                    ></ArrowNarrowDownIcon>
                    <span v-if="typeof diff === 'number'"
                      >{{ Math.abs(diff) }}%</span
                    >
                    <span v-else>{{ t('aggregate.infinite') }}</span>
                  </div>
                </UITag>
              </div>
            </template>
            {{ t('aggregate.tooltipComparison', { title }) }}
          </HLTooltip>
        </div>
      </div>
    </div>
  </div>
</template>

<style>
.funnel-analytics-card .card-main-text {
  font-size: 30px !important;
  font-weight: 600 !important;
}
.ui-tag-margin {
  margin-top: 8px;
}
</style>
