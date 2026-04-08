<script lang="ts" setup>
  import { MAX_FILTER_GROUPS, MAX_NESTED_FILTERS, useAdvancedFilters } from '@/composables/useAdvancedFilters'
import { MaterialFilterListOffIcon } from '@gohighlevel/ghl-icons/24/material/rounded'
import { FilterLinesIcon, PlusIcon, XCloseIcon } from '@gohighlevel/ghl-icons/24/outline'
import {
  HLButton,
  HLDrawer,
  HLDrawerContent,
  HLForm,
  HLFormItem,
  HLHeaderLite,
  HLHeaderLiteItem,
  HLIcon,
  HLSectionFooter,
  HLSectionFooterItem,
  HLSelect,
  HLText,
  HLTooltip,
} from '@platform-ui/highrise'
import { inject, ref } from 'vue'

  const store = inject<any>('store')
  const formRef = ref()

  const {
    t,
    filterStore,
    showAdvancedFilters,
    localFilters,
    fieldOptions,
    operatorOptions,
    conditionOptions,
    formRules,
    advancedFiltersApplied,
    canAddMoreGroups,
    fieldSearchQueries,
    getValueOptions,
    isFieldLoading,
    optionRenderer,
    handleOpen,
    handleClose,
    handleClear,
    handleApply,
    handleFieldChange,
    handleValueChange,
    handleScroll,
    handleSearch,
    addFilterGroup,
    addNestedFilter,
    removeFilter,
    toggleFilterGroupType,
    toggleTopGroupType,
    canAddNestedFilter,
  } = useAdvancedFilters(store, formRef)
</script>

<template>
  <HLButton
    id="analytics-header-advanced-filter-icon"
    @click="handleOpen"
    variant="secondary"
    size="md"
    :color="advancedFiltersApplied ? 'blue' : 'gray'"
  >
    <template #iconRight>
      <HLIcon :size="15">
        <FilterLinesIcon />
      </HLIcon>
    </template>
    {{ t('filters.advancedFilter') }}
  </HLButton>
  <HLDrawer id="advanced-filters-drawer" v-model:show="showAdvancedFilters" :width="360" placement="right">
    <HLDrawerContent id="advanced-filters-drawer-content">
      <template #header>
        <HLHeaderLite :title="t('filters.advancedFilter')" :closable="false" size="lg">
          <template #header-content-right>
            <HLHeaderLiteItem justify="end" align="center">
              <HLButton id="advanced-filters-clear-button" variant="text" size="xs" color="gray" @click="handleClear">
                <template #iconLeft>
                  <HLIcon :size="14" class="text-gray-700">
                    <MaterialFilterListOffIcon />
                  </HLIcon>
                </template>
                {{ t('filters.clearFilters') }}
              </HLButton>
            </HLHeaderLiteItem>
          </template>
        </HLHeaderLite>
      </template>

      <!-- Filter Content -->
      <HLForm ref="formRef" :model="localFilters" :rules="formRules" :show-label="false" :show-require-mark="false">
        <div class="px-2 py-3 relative">
          <!-- Top-level vertical line connecting all FilterGroups and Add Filter button -->
          <div
            v-if="localFilters.filters.length > 0"
            class="absolute left-1/2 transform -translate-x-1/2 w-px border-l border-dashed border-gray-400 z-0 top-4 bottom-4 bg-none"
          />

          <!-- Loop through FilterGroups in the Filter -->
          <div v-for="(filterGroup, filterGroupIndex) in localFilters.filters" :key="`filter-group-${filterGroupIndex}`" class="relative z-10">
            <!-- Filter Group Container -->
            <div class="border border-primary-300 rounded-sm p-2 bg-primary-25 relative">
              <!-- Vertical line within FilterGroup connecting conditions and Add Nested Filter button -->
              <div
                v-if="filterGroup.filters.length > 0"
                class="absolute left-1/2 transform -translate-x-1/2 w-px border-l border-gray-400 border-dashed z-0 top-4 bottom-4 bg-none"
              />

              <!-- Loop through FilterConditions in this FilterGroup -->
              <div v-for="(condition, conditionIndex) in filterGroup.filters" :key="`filter-condition-${filterGroupIndex}-${conditionIndex}`" class="relative z-10">
                <div class="flex flex-col items-center">
                  <div class="flex items-start w-full gap-2 relative z-10">
                    <div class="flex items-center flex-col flex-1 gap-1 min-w-0 bg-primary-25 relative z-10">
                      <!-- Select Field -->
                      <HLFormItem :path="`filters[${filterGroupIndex}].filters[${conditionIndex}].field`" class="w-full min-w-0 mb-0">
                        <HLSelect
                          :id="`filter-field-${filterGroupIndex}-${conditionIndex}`"
                          v-model:value="condition.field"
                          @update:value="handleFieldChange(condition)"
                          :options="fieldOptions"
                          :placeholder="t('filters.placeholders.selectField')"
                          class="w-full min-w-0"
                          size="2xs"
                          filterable
                          :aria-labelledby="`filter-field-label-${filterGroupIndex}-${conditionIndex}`"
                        />
                      </HLFormItem>
                      <!-- Operator Select -->
                      <HLFormItem :path="`filters[${filterGroupIndex}].filters[${conditionIndex}].operator`" class="w-full min-w-0 mb-0">
                        <HLSelect
                          :id="`filter-operator-${filterGroupIndex}-${conditionIndex}`"
                          v-model:value="condition.operator"
                          :options="operatorOptions"
                          :placeholder="t('filters.placeholders.selectOperator')"
                          class="w-full min-w-0"
                          size="2xs"
                          :aria-labelledby="`filter-operator-label-${filterGroupIndex}-${conditionIndex}`"
                        />
                      </HLFormItem>
                      <!-- Value Multi-Select -->
                      <HLFormItem :path="`filters[${filterGroupIndex}].filters[${conditionIndex}].value`" class="w-full min-w-0 mb-0">
                        <HLSelect
                          :id="`filter-value-${filterGroupIndex}-${conditionIndex}`"
                          v-model:value="condition.value"
                          @update:value="(val: string[] | undefined) => handleValueChange(condition, val)"
                          :options="getValueOptions(condition.field, fieldSearchQueries.get(condition.field) || '', condition.value ?? [])"
                          :option-renderer="optionRenderer"
                          :placeholder="t('filters.placeholders.selectValue')"
                          :multiple="true"
                          :loading="isFieldLoading(condition.field, fieldSearchQueries.get(condition.field) || '')"
                          :filterable="true"
                          @scroll="() => handleScroll(condition.field, fieldSearchQueries.get(condition.field) || '')"
                          @search="(query: string) => handleSearch(condition.field, query)"
                          :remote="filterStore.filterFields.find(f => f.field === condition.field)?.searchable || false"
                          class="w-full min-w-0"
                          size="2xs"
                          :aria-labelledby="`filter-value-label-${filterGroupIndex}-${conditionIndex}`"
                          :allowTagTruncation="true"
                        />
                      </HLFormItem>
                    </div>
                    <!-- Remove Button -->
                    <HLButton
                      @click="removeFilter(filterGroupIndex, conditionIndex)"
                      :aria-label="t('filters.removeFilter')"
                      size="3xs"
                      color="gray"
                      variant="ghost"
                    >
                      <template #icon>
                        <XCloseIcon />
                      </template>
                    </HLButton>
                  </div>

                  <!-- AND/OR Toggle between conditions within FilterGroup -->
                  <div
                    v-if="conditionIndex < filterGroup.filters.length - 1"
                    class="flex justify-center w-fit items-center p-0.5 border rounded-md border-primary-200 bg-white my-2.5 relative z-10"
                    role="radiogroup"
                    :aria-label="conditionOptions.map(o => o.label).join(' / ')"
                  >
                    <div
                      v-for="groupOption in conditionOptions"
                      :key="`group-toggle-${filterGroupIndex}-${conditionIndex}-${groupOption.value}`"
                      :class="[
                        'px-2 py-1 text-xs font-medium rounded cursor-pointer transition-all duration-200',
                        filterGroup.group === groupOption.value ? 'bg-primary-600' : 'bg-transparent',
                      ]"
                      role="radio"
                      tabindex="0"
                      :aria-checked="filterGroup.group === groupOption.value"
                      :aria-label="groupOption.label"
                      @click="toggleFilterGroupType(filterGroupIndex, groupOption.value)"
                      @keydown.enter="toggleFilterGroupType(filterGroupIndex, groupOption.value)"
                      @keydown.space.prevent="toggleFilterGroupType(filterGroupIndex, groupOption.value)"
                    >
                      <HLText size="xs" weight="semibold" :class="[filterGroup.group === groupOption.value ? 'text-white' : 'text-gray-600']">
                        {{ groupOption.label }}
                      </HLText>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Add Nested Filter Button (adds FilterCondition to this FilterGroup) -->
              <div class="mt-2 flex justify-center relative z-10">
                <HLTooltip :disabled="canAddNestedFilter(filterGroupIndex)" placement="top" variant="dark">
                  <template #trigger>
                    <div class="inline-block">
                      <HLButton
                        :id="`add-nested-filter-${filterGroupIndex}`"
                        variant="secondary"
                        size="xs"
                        :disabled="!canAddNestedFilter(filterGroupIndex)"
                        @click="addNestedFilter(filterGroupIndex)"
                      >
                        <template #iconLeft>
                          <PlusIcon class="w-4 h-4" />
                        </template>
                        {{ t('filters.addNestedFilter') }}
                      </HLButton>
                    </div>
                  </template>
                  {{ t('filters.maxFiltersReached', [MAX_NESTED_FILTERS]) }}
                </HLTooltip>
              </div>
            </div>

            <!-- AND/OR Toggle between FilterGroups -->
            <div
              v-if="filterGroupIndex < localFilters.filters.length - 1"
              class="flex justify-center w-fit items-center p-0.5 border rounded-md border-primary-200 bg-white my-3.5 mx-auto relative z-10"
              role="radiogroup"
              :aria-label="conditionOptions.map(o => o.label).join(' / ')"
            >
              <div
                v-for="topOption in conditionOptions"
                :key="`top-toggle-${filterGroupIndex}-${topOption.value}`"
                :class="[
                  'px-2 py-1 text-xs font-medium rounded cursor-pointer transition-all duration-200',
                  localFilters.group === topOption.value ? 'bg-primary-600' : 'bg-transparent',
                ]"
                role="radio"
                tabindex="0"
                :aria-checked="localFilters.group === topOption.value"
                :aria-label="topOption.label"
                @click="toggleTopGroupType(topOption.value)"
                @keydown.enter="toggleTopGroupType(topOption.value)"
                @keydown.space.prevent="toggleTopGroupType(topOption.value)"
              >
                <HLText size="xs" weight="semibold" :class="[localFilters.group === topOption.value ? 'text-white' : 'text-gray-600']">
                  {{ topOption.label }}
                </HLText>
              </div>
            </div>
          </div>

          <!-- Add Filter Group Button (adds FilterGroup to the single Filter) -->
          <div class="flex justify-center relative z-10" :class="[localFilters.filters.length > 0 ? 'mt-4' : '']">
            <HLTooltip :disabled="canAddMoreGroups" placement="top" variant="dark">
              <template #trigger>
                <div class="inline-block">
                  <HLButton
                    id="add-filter-group-button"
                    variant="secondary"
                    size="xs"
                    :disabled="!canAddMoreGroups"
                    @click="addFilterGroup"
                  >
                    <template #iconLeft>
                      <PlusIcon class="w-4 h-4" />
                    </template>
                    {{ t('filters.addFilter') }}
                  </HLButton>
                </div>
              </template>
              {{ t('filters.maxFiltersReached', [MAX_FILTER_GROUPS]) }}
            </HLTooltip>
          </div>
        </div>
      </HLForm>

      <template #footer>
        <HLSectionFooter id="footer" :top-padding="false" :bottom-padding="false" :horizontal-padding="false">
          <HLSectionFooterItem justify="start" align="center">
            <HLButton id="cancel-filters-button" variant="secondary" @click="handleClose">
              {{ t('filters.cancel') }}
            </HLButton>
          </HLSectionFooterItem>
          <HLSectionFooterItem justify="end" align="center">
            <HLButton id="apply-filters-button" color="blue" variant="primary" @click="handleApply">
              {{ t('filters.apply') }}
            </HLButton>
          </HLSectionFooterItem>
        </HLSectionFooter>
      </template>
    </HLDrawerContent>
  </HLDrawer>
</template>
