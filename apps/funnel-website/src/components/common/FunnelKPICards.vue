<script setup lang="ts">
import type { KPIData } from '@/composition/useFunnelKPIStats'
import { useVueI18n } from '@/plugin/vue-i18n'
import { computed } from 'vue'

// --- Type Definitions ---
interface Props {
  data: KPIData | null
  loading: boolean
}

type DeltaDirection = 'up' | 'down' | 'neutral'

interface KPICard {
  key: string
  labelKey: string
  isTrafficSource?: boolean
}

// --- Props ---
const props = defineProps<Props>()

// --- State ---
const t = useVueI18n()

const cards: KPICard[] = [
  { key: 'totalVisitors', labelKey: 'stats.kpiTotalVisitors' },
  { key: 'totalOptIns', labelKey: 'stats.kpiTotalOptIns' },
  { key: 'optInConvRate', labelKey: 'stats.kpiOptInConvRate' },
  { key: 'avgTimeOnPage', labelKey: 'stats.kpiAvgTimeOnPage' },
  { key: 'topTrafficSource', labelKey: 'stats.kpiTopTrafficSource', isTrafficSource: true },
]

// --- Computed ---
const deltaDirection = (delta: number | undefined): DeltaDirection => {
  if (delta === undefined || delta === null) return 'neutral'
  if (delta > 0) return 'up'
  if (delta < 0) return 'down'
  return 'neutral'
}

const deltaClass = computed(() => (delta: number | undefined): string => {
  const dir = deltaDirection(delta)
  if (dir === 'up') return 'text-green-600 bg-green-50'
  if (dir === 'down') return 'text-red-600 bg-red-50'
  return 'text-gray-500 bg-gray-100'
})

const deltaLabel = computed(() => (delta: number | undefined): string => {
  if (delta === undefined || delta === null) return ''
  const dir = deltaDirection(delta)
  const arrow = dir === 'up' ? '↑' : dir === 'down' ? '↓' : '–'
  const abs = Math.abs(delta)
  return `${arrow} ${abs}% ${t('stats.kpiVsPrev')}`
})
</script>

<template>
  <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
    <!-- Skeleton loaders -->
    <template v-if="props.loading">
      <div
        v-for="i in 5"
        :key="`skeleton-${i}`"
        class="bg-white border border-gray-200 rounded-xl p-4 space-y-3"
      >
        <div class="h-3 bg-gray-100 rounded animate-pulse w-3/4" />
        <div class="h-7 bg-gray-100 rounded animate-pulse w-1/2" />
        <div class="h-5 bg-gray-100 rounded animate-pulse w-2/3" />
      </div>
    </template>

    <!-- Populated cards -->
    <template v-else>
      <div
        v-for="card in cards"
        :key="card.key"
        class="bg-white border border-gray-200 rounded-xl p-4 flex flex-col gap-2"
      >
        <!-- Label -->
        <span class="text-xs font-medium text-gray-500 uppercase tracking-wide leading-tight">
          {{ t(card.labelKey) }}
        </span>

        <!-- Top Traffic Source card -->
        <template v-if="card.isTrafficSource">
          <span class="text-base font-bold text-gray-900 leading-tight truncate">
            {{ props.data?.topTrafficSource?.name ?? '—' }}
          </span>
          <span class="text-xs text-gray-500">
            {{
              props.data?.topTrafficSource?.share !== undefined
                ? t('stats.kpiTrafficShare', { pct: props.data.topTrafficSource.share })
                : '—'
            }}
          </span>
        </template>

        <!-- Standard value cards -->
        <template v-else>
          <span class="text-2xl font-bold text-gray-900 leading-tight">
            {{ props.data ? (props.data as any)[card.key]?.value ?? '—' : '—' }}
          </span>
          <span
            v-if="props.data && (props.data as any)[card.key]?.delta !== undefined"
            class="inline-flex items-center self-start rounded-full px-2 py-0.5 text-xs font-medium"
            :class="deltaClass((props.data as any)[card.key]?.delta)"
          >
            {{ deltaLabel((props.data as any)[card.key]?.delta) }}
          </span>
        </template>
      </div>
    </template>
  </div>
</template>
