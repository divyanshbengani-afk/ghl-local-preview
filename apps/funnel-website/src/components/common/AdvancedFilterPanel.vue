<script setup lang="ts">
// External Imports
import { useVueI18n } from '@/plugin/vue-i18n'
import { Filter02Icon, PlusIcon, XCloseIcon } from '@gohighlevel/ghl-icons/24/outline'
import { UIButton, UITag } from '@gohighlevel/ghl-ui'
import { computed } from 'vue'
import type { FilterChip, FilterCondition, FilterType } from '@/composition/useAdvancedFilter'

// Type Definitions
interface Props {
  isOpen: boolean
  activeFilters: FilterChip[]
  builderState: {
    selectedType: FilterType | ''
    selectedCondition: FilterCondition | ''
    selectedValue: string | number | ''
  }
  conditionOptions: { label: string; value: FilterCondition }[]
  canAddFilter: boolean
  activeFilterCount: number
  filterTypeOptions: { label: string; value: FilterType }[]
}

// Props & Emits
const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'togglePanel'): void
  (e: 'typeChange', type: FilterType | ''): void
  (e: 'conditionChange', condition: FilterCondition): void
  (e: 'valueChange', value: string | number): void
  (e: 'addFilter'): void
  (e: 'removeFilter', id: string): void
  (e: 'clearAll'): void
}>()

// State
const t = useVueI18n()

// Status options shown when type = status
const STATUS_OPTIONS = ['Live', 'Draft']

// Computed
const showConditionStep = computed(() => !!props.builderState.selectedType)
const showValueStep = computed(() => !!props.builderState.selectedCondition)

const isNumericType = computed(() => {
  return ['steps', 'perf_views', 'perf_optins', 'perf_revenue', 'perf_conv'].includes(
    props.builderState.selectedType
  )
})
</script>

<template>
  <div>
    <!-- Trigger button (rendered inline in parent, not here) -->
    <!-- Panel -->
    <Transition name="filter-slide">
      <div
        v-if="props.isOpen"
        id="advanced-filter-panel"
        class="bg-white border border-gray-200 rounded-xl shadow-sm mb-3 overflow-hidden"
      >
        <!-- Active chips row -->
        <div class="flex items-center gap-2 flex-wrap px-4 py-3 border-b border-gray-100">
          <Filter02Icon class="w-3.5 h-3.5 text-gray-400 shrink-0" />
          <span class="text-xs font-semibold text-gray-500 shrink-0">{{ t('advancedFilter.activeFilters') }}:</span>

          <span
            v-if="!props.activeFilters.length"
            class="text-xs text-gray-400 italic"
          >{{ t('advancedFilter.noneHint') }}</span>

          <div v-else class="flex items-center gap-1.5 flex-wrap">
            <div
              v-for="chip in props.activeFilters"
              :key="chip.id"
              class="flex items-center gap-1 bg-blue-50 border border-blue-200 rounded-full px-2.5 py-0.5 text-xs text-blue-700"
            >
              {{ chip.label }}
              <button
                class="text-blue-400 hover:text-blue-700 ml-0.5 transition-colors"
                @click="emit('removeFilter', chip.id)"
              >
                <XCloseIcon class="w-3 h-3" />
              </button>
            </div>
          </div>

          <button
            v-if="props.activeFilters.length"
            class="ml-auto text-xs text-red-500 hover:text-red-700 font-medium transition-colors"
            @click="emit('clearAll')"
          >
            {{ t('advancedFilter.clearAll') }}
          </button>
        </div>

        <!-- Builder row -->
        <div class="flex items-center gap-2 flex-wrap px-4 py-3">
          <!-- Step 1: Type -->
          <select
            class="border border-gray-300 rounded-lg text-sm px-3 py-1.5 text-gray-700 outline-none focus:border-blue-500 transition-colors bg-white"
            :value="props.builderState.selectedType"
            @change="emit('typeChange', ($event.target as HTMLSelectElement).value as FilterType | '')"
          >
            <option value="">{{ t('advancedFilter.chooseFilter') }}</option>
            <option
              v-for="opt in props.filterTypeOptions"
              :key="opt.value"
              :value="opt.value"
            >
              {{ opt.label }}
            </option>
          </select>

          <!-- Arrow + Step 2: Condition -->
          <template v-if="showConditionStep">
            <span class="text-gray-400 text-sm">→</span>
            <select
              class="border border-gray-300 rounded-lg text-sm px-3 py-1.5 text-gray-700 outline-none focus:border-blue-500 transition-colors bg-white min-w-[120px]"
              :value="props.builderState.selectedCondition"
              @change="emit('conditionChange', ($event.target as HTMLSelectElement).value as FilterCondition)"
            >
              <option value="">{{ t('advancedFilter.chooseCondition') }}</option>
              <option
                v-for="opt in props.conditionOptions"
                :key="opt.value"
                :value="opt.value"
              >
                {{ opt.label }}
              </option>
            </select>
          </template>

          <!-- Arrow + Step 3: Value -->
          <template v-if="showValueStep">
            <span class="text-gray-400 text-sm">→</span>

            <!-- Status: dropdown -->
            <select
              v-if="props.builderState.selectedType === 'status'"
              class="border border-gray-300 rounded-lg text-sm px-3 py-1.5 text-gray-700 outline-none focus:border-blue-500 bg-white"
              :value="props.builderState.selectedValue"
              @change="emit('valueChange', ($event.target as HTMLSelectElement).value)"
            >
              <option value="">{{ t('advancedFilter.selectValue') }}</option>
              <option v-for="s in STATUS_OPTIONS" :key="s" :value="s">{{ s }}</option>
            </select>

            <!-- Numeric: number input -->
            <input
              v-else-if="isNumericType"
              type="number"
              min="0"
              :value="props.builderState.selectedValue"
              :placeholder="t('advancedFilter.enterNumber')"
              class="border border-gray-300 rounded-lg text-sm px-3 py-1.5 text-gray-700 outline-none focus:border-blue-500 w-28"
              @input="emit('valueChange', Number(($event.target as HTMLInputElement).value))"
            />

            <!-- Text: text input -->
            <input
              v-else
              type="text"
              :value="props.builderState.selectedValue"
              :placeholder="t('advancedFilter.enterValue')"
              class="border border-gray-300 rounded-lg text-sm px-3 py-1.5 text-gray-700 outline-none focus:border-blue-500 w-40"
              @input="emit('valueChange', ($event.target as HTMLInputElement).value)"
            />
          </template>

          <!-- Add button -->
          <UIButton
            id="advanced-filter-add-btn"
            type="primary"
            size="small"
            :disabled="!props.canAddFilter"
            class="ml-1"
            @click="emit('addFilter')"
          >
            <PlusIcon class="w-4 h-4 mr-1" />
            {{ t('advancedFilter.addFilter') }}
          </UIButton>
        </div>

        <!-- Footer -->
        <div class="flex items-center justify-between px-4 py-2 border-t border-gray-100">
          <button
            v-if="props.activeFilters.length"
            class="text-xs text-red-500 hover:text-red-700 transition-colors"
            @click="emit('clearAll')"
          >
            ✕ {{ t('advancedFilter.clearAll') }}
          </button>
          <span v-else />
          <UIButton
            id="advanced-filter-done-btn"
            type="default"
            size="small"
            @click="emit('togglePanel')"
          >
            {{ t('common.done') }}
          </UIButton>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.filter-slide-enter-active,
.filter-slide-leave-active {
  transition: all 0.2s ease;
}
.filter-slide-enter-from,
.filter-slide-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
