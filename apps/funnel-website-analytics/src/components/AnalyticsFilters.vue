<script lang="ts" setup>
  import { useVueI18n } from '@/plugin/vue-i18n'
  import { SelectBaseOption, UIDatepicker } from '@platform-ui/ghl-ui'
  import { HLTooltip } from '@platform-ui/highrise'
  import { unwrapValue } from '@platform-ui/vue-compat-utils'
  import moment from 'moment'
  import { computed, inject } from 'vue'

  import { ANALYTICS_TYPE } from '@/helper/const'
  import { defaultTabMap, getFilterFieldsByType, tabOptionsMap, useFilters } from '@/store'
  import { AnalyticsType, FilterGroupType } from '@/types'
  import { InfoCircleIcon } from '@gohighlevel/ghl-icons/24/outline'
  import { UIButton, UISelect } from '@platform-ui/ghl-ui'
  import { debounce } from 'lodash'
  import { useRouter } from 'vue-router'
  import AdvancedFilters from './AdvancedFilters.vue'
  import ExternalAnalyticsFilter from './ExternalAnalyticsFilter.vue'
  import FunnelSelector from './FunnelSelector.vue'

  const filterStore = useFilters()
  const router = useRouter()
  const emitter = inject<any>('emitter')
  const parentStore = inject<any>('store')
  const t = useVueI18n()

  const isLevelUpFeatureActive = computed(() => parentStore.getters['LevelUpDayFlag/isfeatursActive'])

  const typesList = computed<SelectBaseOption[]>(() => {
    const options: SelectBaseOption[] = [
      {
        label: t('filters.types.funnels'),
        value: ANALYTICS_TYPE.FUNNEL,
      },
      {
        label: t('filters.types.websites'),
        value: ANALYTICS_TYPE.WEBSITE,
      },
      {
        label: t('filters.types.qrCodes'),
        value: ANALYTICS_TYPE.QR_CODE,
      },
      {
        label: t('filters.types.webinars'),
        value: ANALYTICS_TYPE.WEBINAR,
      },
      {
        label: t('filters.types.blogs'),
        value: ANALYTICS_TYPE.BLOG,
      },
    ]

    if (isLevelUpFeatureActive.value) {
      options.push(
        {
          label: t('filters.types.forms'),
          value: ANALYTICS_TYPE.FORM,
        },
        {
          label: t('filters.types.surveys'),
          value: ANALYTICS_TYPE.SURVEY,
        }
      )
    }

    options.push({
      label: t('filters.types.externalAnalytics'),
      value: ANALYTICS_TYPE.EXTERNAL_ANALYTICS,
    })

    return options
  })

  const dateRangeUpdate = debounce((value: [number, number]) => {
    const [from, to] = value
    filterStore.start = from
    filterStore.end = to

    const fromQuery = moment(from).format('YYYY-MM-DD')
    const toQuery = moment(to).format('YYYY-MM-DD')

    router.push({
      name: 'analytics-v2',
      query: {
        ...unwrapValue(router?.currentRoute)?.query,
        start: fromQuery,
        end: toQuery,
      },
    })
    emitter.emit('update-analytics-card-data')
  }, 100)

  const type = computed({
    get: () => {
      return filterStore.type as string
    },
    set: (value: AnalyticsType) => {
      filterStore.type = value
      filterStore.entityId = undefined
      filterStore.options = tabOptionsMap[value]

      // if the tab is not available for the selected type, set the default tab of that type
      const defaultSelectedTab = tabOptionsMap[value].find(item => item.event === filterStore.tab)?.event || defaultTabMap[value]

      filterStore.tab = defaultSelectedTab
      filterStore.tabName = tabOptionsMap[value].find(item => item.event === defaultSelectedTab)?.titleKey || defaultSelectedTab
      filterStore.filterFields = getFilterFieldsByType(value)
      filterStore.advancedFilters = {
        group: FilterGroupType.OR,
        filters: [],
      }

      router.push({
        name: 'analytics-v2',
        query: {
          ...unwrapValue(router?.currentRoute)?.query,
          type: value,
          tab: defaultSelectedTab,
          entityId: undefined,
        },
      })
    },
  })

  const shortcuts = computed(() => {
    const generated = filterStore.generateShortcuts()
    return Object.fromEntries(Object.entries(generated).map(([key, value]) => [t(`filters.shortcuts.${key}`), value]))
  })

  const dateRange = computed({
    get: () => {
      return [filterStore.start, filterStore.end]
    },
    set: (value: [number, number]) => {
      const [start, end] = value
      filterStore.start = start
      filterStore.end = end
    },
  })

  /**
   * Check if current type is External Analytics
   */
  const isExternalAnalytics = computed(() => filterStore.type === ANALYTICS_TYPE.EXTERNAL_ANALYTICS)

  const showAdvancedFilters = computed(() => {
    return ([ANALYTICS_TYPE.FUNNEL, ANALYTICS_TYPE.WEBSITE, ANALYTICS_TYPE.WEBINAR] as AnalyticsType[]).includes(filterStore.type)
  })

  const dateDisabled = (ts: number) => {
    const selectedDate = new Date(ts)
    const today = new Date()

    // Reset time parts to compare just the dates
    selectedDate.setHours(0, 0, 0, 0)
    today.setHours(0, 0, 0, 0)

    return selectedDate > today
  }
</script>
<template>
  <div class="flex items-center justify-between">
    <div class="flex items-center gap-2">
      <UISelect id="analytics-select-category" v-model:value="type" :options="typesList" :clearable="false" class="w-42" />
      <ExternalAnalyticsFilter v-if="isExternalAnalytics" />
      <FunnelSelector v-else :key="type" />
    </div>
    <div class="flex items-center gap-2">
      <HLTooltip placement="top" variant="dark">
        <template #trigger>
          <a
            href="https://help.leadconnectorhq.com/support/solutions/articles/155000002342-understanding-terms-of-funnel-analytics"
            target="_blank"
            :aria-label="t('aboutStats')"
          >
            <UIButton id="analytics-header-info-icon" type="default" size="medium">
              <InfoCircleIcon class="w-4 h-4 text-gray-900"></InfoCircleIcon>
            </UIButton>
          </a>
        </template>
        {{ t('aboutStats') }}
      </HLTooltip>
      <UIDatepicker
        class="w-72"
        id="analytics-date-range-picker"
        type="daterange"
        :clearable="false"
        :panel="false"
        @update:value="dateRangeUpdate"
        :shortcuts="shortcuts"
        :value="dateRange"
        :isDateDisabled="dateDisabled"
      />
      <!-- <UIDropdown
        :options="actions"
        id="analytics-header-actions-dropdown"
        trigger="click"
        placement="top"
        size="medium"
        @select="actionSelect"
      >
        <UIButton id="analytics-header-actions-icon">
          <DotsVerticalIcon class="w-4 h-4"></DotsVerticalIcon>
        </UIButton>
      </UIDropdown> -->
      <AdvancedFilters v-if="showAdvancedFilters" />
    </div>
  </div>
</template>
