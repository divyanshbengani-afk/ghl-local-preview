<script setup lang="ts">
import { useVueI18n } from '@/plugin/vue-i18n'
import { InfoCircleIcon } from '@gohighlevel/ghl-icons/24/outline'

// --- Type Definitions ---
interface Props {
  text: string | null
  linkText?: string
}

// --- Props ---
const props = defineProps<Props>()

// --- Emits ---
const emit = defineEmits<{
  (e: 'linkClick'): void
}>()

// --- State ---
const t = useVueI18n()

// --- Methods ---
const onLinkClick = () => {
  emit('linkClick')
}
</script>

<template>
  <div
    v-if="props.text"
    class="flex items-center justify-between gap-3 bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-sm mb-4"
  >
    <div class="flex items-center gap-2 min-w-0">
      <InfoCircleIcon class="h-4 w-4 text-blue-500 flex-shrink-0" />
      <span class="text-gray-700 truncate">{{ props.text }}</span>
    </div>
    <span
      v-if="props.linkText"
      class="text-blue-600 underline cursor-pointer whitespace-nowrap hover:text-blue-800 transition-colors flex-shrink-0"
      @click="onLinkClick"
    >
      {{ props.linkText }} →
    </span>
  </div>
</template>
