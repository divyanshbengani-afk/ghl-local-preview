<script setup lang="ts">
import { useVueI18n } from '@/plugin/vue-i18n'
import { Calendar01Icon } from '@gohighlevel/ghl-icons/24/outline'

// --- Type Definitions ---
interface Props {
  modelValue: 7 | 14 | 30 | 90
}

// --- Props ---
const props = defineProps<Props>()

// --- Emits ---
const emit = defineEmits<{
  (e: 'update:modelValue', value: 7 | 14 | 30 | 90): void
}>()

// --- State ---
const t = useVueI18n()

const periods: Array<7 | 14 | 30 | 90> = [7, 14, 30, 90]

// --- Methods ---
const onSelectChange = (event: Event) => {
  const target = event.target as HTMLSelectElement
  emit('update:modelValue', Number(target.value) as 7 | 14 | 30 | 90)
}
</script>

<template>
  <div
    class="border border-gray-200 rounded-md px-3 py-1.5 flex items-center gap-1.5 bg-white text-sm"
  >
    <Calendar01Icon class="h-4 w-4 text-gray-500 flex-shrink-0" />
    <span class="text-gray-600 whitespace-nowrap">{{ t('stats.metricsLabel') }}</span>
    <select
      :value="props.modelValue"
      class="border-0 bg-transparent font-semibold text-gray-900 text-sm focus:outline-none focus:ring-0 cursor-pointer pr-1"
      @change="onSelectChange"
    >
      <option
        v-for="period in periods"
        :key="period"
        :value="period"
      >
        {{ t('stats.lastXDays', { days: period }) }}
      </option>
    </select>
  </div>
</template>
