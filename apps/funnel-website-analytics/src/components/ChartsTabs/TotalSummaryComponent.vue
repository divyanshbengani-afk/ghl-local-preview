<script lang="ts" setup>
import AggregateCount from '@/components/Cards/AggregateCount.vue'
import { useVueI18n } from '@/plugin/vue-i18n'
import { defaultTabMap, useFilters } from '@/store'
import { UIDivider } from '@platform-ui/ghl-ui'
const filterStore = useFilters()
const t = useVueI18n()
</script>

<template>
  <div class="relative mt-[48px]">
    <UIDivider :dashed="false" :vertical="false" />

    <div class="grid grid-cols-2 items-center mt-[-30px]">
      <AggregateCount
        class="px-2 py-4"
        :title="t(filterStore.tabName)"
        :event="filterStore.tab"
        :unique="false"
      ></AggregateCount>
      <AggregateCount
        v-if="filterStore.tab == defaultTabMap[filterStore.type]"
        class="px-2 py-4"
        :title="t('analytics.uniqueLabel', { label: t(filterStore.tabName) })"
        :event="filterStore.tab"
        :unique="true"
      ></AggregateCount>
    </div>
  </div>
</template>
<style scoped></style>
