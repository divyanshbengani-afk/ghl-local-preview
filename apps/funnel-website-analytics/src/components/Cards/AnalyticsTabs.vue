<script lang="ts" setup>
  import { ANALYTICS_TYPE } from '@/helper/const'
  import { useVueI18n } from '@/plugin/vue-i18n'
  import { useFilters } from '@/store'
  import { UIRadioGroup, UIRadioGroupItem, UISpace } from '@platform-ui/ghl-ui'
  import { unwrapValue } from '@platform-ui/vue-compat-utils'
  import { computed, inject } from 'vue'
  import { useRouter } from 'vue-router'
  import AggregateCount from './AggregateCount.vue'
  const t = useVueI18n()
  const filterStore = useFilters()
  const store = inject<any>('store')
  const router = useRouter()
  const tab = computed({
    get: () => {
      return filterStore.tab as string
    },
    set: (tab: any) => {
      filterStore.tab = tab.event
      filterStore.tabName = tab.titleKey
      router.push({
        name: 'analytics-v2',
        ...router.currentRoute,
        query: { ...unwrapValue(router?.currentRoute)?.query, tab: tab.event },
      })
    },
  })

  const isWebinarAnalyticsEnabled = computed(() => {
    return store?.getters?.['featureFlags/getForLocation']?.('funnels.webinarAnalytics') ?? false
  })

  const getOptions = computed(() => {
    const isAll = !filterStore.entityId || filterStore.entityId === 'all'
    const recurring = isAll ? true : (filterStore as any).entityFlags?.recurring

    // For External Analytics, use the computed tab options based on filter selection
    if (filterStore.type === ANALYTICS_TYPE.EXTERNAL_ANALYTICS) {
      return filterStore.getExternalAnalyticsTabOptions
    }

    if (filterStore.type !== ANALYTICS_TYPE.WEBINAR) {
      return filterStore.options
    }

    if (!isWebinarAnalyticsEnabled.value) {
      return filterStore.options.filter((item: any) => item.event === 'page_view')
    }

    return filterStore.options.filter((item: any) => {
      if (item.event === 'recurring_webinar') {
        return recurring === true
      }
      return true
    })
  })
</script>
<template>
  <UIRadioGroup
    v-model:value="tab"
    name="analytics-tabs"
    class="w-full analytics-tabs"
    :class="{
      'webinar-3-tabs': filterStore.type === ANALYTICS_TYPE.WEBINAR && getOptions.length === 3,
      'webinar-2-tabs': filterStore.type === ANALYTICS_TYPE.WEBINAR && getOptions.length === 2,
      'external-1-tab': filterStore.type === ANALYTICS_TYPE.EXTERNAL_ANALYTICS && getOptions.length === 1,
      'external-3-tabs': filterStore.type === ANALYTICS_TYPE.EXTERNAL_ANALYTICS && getOptions.length === 3,
    }"
  >
    <UISpace class="w-full" justify="space-between">
      <UIRadioGroupItem
        :key="`${filterStore.type}_${item.event}`"
        v-for="item in getOptions"
        :value="item.event"
        :disabled="false"
        :compact="true"
        @click="() => (tab = item)"
        class="p-0"
      >
        <template #content>
          <AggregateCount class="px-2 py-4" :title="t(item.titleKey)" :event="item.event"></AggregateCount>
        </template>
      </UIRadioGroupItem>
    </UISpace>
  </UIRadioGroup>
</template>
<style>
  .analytics-tabs .hr-space div[role='none'] {
    width: 24%;
  }

  .analytics-tabs.webinar-3-tabs .hr-space div[role='none'] {
    width: 32%;
  }

  .analytics-tabs.webinar-2-tabs .hr-space div[role='none'] {
    width: 48%;
  }

  .analytics-tabs.external-1-tab .hr-space div[role='none'] {
    width: 24%;
  }

  .analytics-tabs.external-3-tabs .hr-space div[role='none'] {
    width: 32%;
  }

  .analytics-tabs.external-1-tab .hr-space div[role='none'] {
    width: 24%;
  }

  .analytics-tabs.external-3-tabs .hr-space div[role='none'] {
    width: 32%;
  }

  .analytics-tabs .hr-space div[role='none'] .hr-radio-button {
    width: 100%;
  }
</style>
