<script setup lang="ts">
import { useVueI18n } from '@/plugin/vue-i18n'
import { ChevronDownIcon } from '@gohighlevel/ghl-icons/24/outline'
import { ref } from 'vue'

// --- Type Definitions ---
interface Props {
  summaryText: string
  loading?: boolean
}

// --- Props ---
const props = defineProps<Props>()

// --- Emits ---
const emit = defineEmits<{
  (e: 'regenerate'): void
}>()

// --- State ---
const t = useVueI18n()
const isExpanded = ref(false)

// --- Methods ---
const toggleExpanded = () => {
  isExpanded.value = !isExpanded.value
}

const onRegenerate = () => {
  emit('regenerate')
}
</script>

<template>
  <div
    class="bg-gradient-to-r from-sky-50 to-blue-50 border border-blue-100 rounded-xl"
  >
    <!-- Header (always visible) -->
    <div
      class="flex items-center gap-2 px-4 py-3 cursor-pointer select-none"
      @click="toggleExpanded"
    >
      <!-- Sparkle icon (inline SVG fallback for Stars01Icon) -->
      <svg
        class="h-4 w-4 text-blue-600 flex-shrink-0"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M12 2l1.8 5.5H19l-4.4 3.2 1.7 5.3L12 13l-4.3 3 1.7-5.3L5 7.5h5.2L12 2z" />
      </svg>

      <span class="flex-1 text-sm font-semibold text-blue-700">
        {{ t('stats.aiSummaryTitle') }}
      </span>

      <!-- Loading indicator -->
      <span
        v-if="props.loading"
        class="text-xs text-blue-400 italic mr-2"
      >
        {{ t('stats.aiSummaryGenerating') }}
      </span>

      <!-- Chevron rotates when expanded -->
      <ChevronDownIcon
        class="h-4 w-4 text-blue-500 transition-transform duration-200 flex-shrink-0"
        :class="{ 'rotate-180': isExpanded }"
      />
    </div>

    <!-- Body (collapsible) -->
    <template v-if="isExpanded">
      <div class="px-4 pb-3 text-sm text-gray-700 leading-relaxed">
        <p v-if="props.loading" class="space-y-2">
          <span class="block h-3 bg-blue-100 rounded animate-pulse w-full" />
          <span class="block h-3 bg-blue-100 rounded animate-pulse w-5/6" />
          <span class="block h-3 bg-blue-100 rounded animate-pulse w-4/6" />
        </p>
        <p v-else>{{ props.summaryText }}</p>
      </div>

      <!-- Footer -->
      <div
        class="px-4 pb-3 pt-1 flex items-center justify-between border-t border-blue-100"
      >
        <a
          class="text-sm text-blue-600 hover:text-blue-800 cursor-pointer transition-colors"
        >
          {{ t('stats.aiSummaryViewInsights') }} →
        </a>
        <button
          class="text-sm text-gray-500 hover:text-gray-700 transition-colors flex items-center gap-1"
          @click.stop="onRegenerate"
        >
          ↻ {{ t('stats.aiSummaryRegenerate') }}
        </button>
      </div>
    </template>
  </div>
</template>
