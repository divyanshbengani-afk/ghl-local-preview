<script setup lang="ts">
import { formatCount } from '@/helper/utils'
import { useVueI18n } from '@/plugin/vue-i18n'
import { UICard, UIDataTable, UITag, UITextLgMedium } from '@platform-ui/ghl-ui'
import dayjs from 'dayjs'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'
import { PropType, h } from 'vue'
import AggregateCountItem from './AggregateCountItem.vue'

dayjs.extend(utc)
dayjs.extend(timezone)

defineProps({
  sessionOverviewData: {
    type: Object as PropType<{
      current: Record<string, any>
      previous: Record<string, any>
    }>,
    default: () => ({
      current: {},
      previous: {},
    }),
    required: true,
  },
  sessionBreakdownData: {
    type: Array as PropType<any[]>,
    required: true,
  },
  loading: {
    type: Boolean,
    required: true,
  },
})

const t = useVueI18n()

const sessionBreakdownColumns = [
  {
    title: t('sessionDate'),
    key: 'sessionStart',
    render(row) {
      if (!row.webinarSession) return t('noFixedTime')
      return h('div', [
        dayjs
          .tz(
            row.webinarSession?.sessionStart,
            row.webinarSession?.timezone || 'UTC'
          )
          .format('MMM DD, YYYY'),
        ...(row.webinarSession?.deleted
          ? [
              h(
                UITag,
                {
                  type: 'error',
                  size: 'small',
                  round: true,
                  bordered: true,
                  class: 'ml-2',
                },
                { default: () => t('deletedSession') }
              ),
            ]
          : []),
      ])
    },
  },
  {
    title: t('registrations'),
    key: 'registrations',
  },
  {
    title: t('attendees'),
    key: 'attendees',
  },
  {
    title: t('converionPercent'),
    key: 'conversionRate',
    render(row) {
      return `${formatCount(row.conversionRate * 100 || 0)}%`
    },
  },
]

const pagination = {
  pageSize: 10,
}
</script>

<template>
  <UICard class="mb-4">
    <div class="flex items-center space-x-2 mb-3">
      <UITextLgMedium class="text-gray-900">
        {{ t('sessionAnalytics') }}
      </UITextLgMedium>
    </div>

    <div class="grid grid-cols-3 gap-4 mb-4">
      <div class="border border-gray-200 rounded-lg p-4">
        <AggregateCountItem
          :title="t('totalRegistrations')"
          :isLoading="loading"
          :count="sessionOverviewData?.current?.totalRegistrations"
          :previousCount="sessionOverviewData?.previous?.totalRegistrations"
        />
      </div>
      <div class="border border-gray-200 rounded-lg p-4">
        <AggregateCountItem
          :title="t('totalAttendees')"
          :isLoading="loading"
          :count="sessionOverviewData?.current?.totalAttendees"
          :previousCount="sessionOverviewData?.previous?.totalAttendees"
        />
      </div>
      <div class="border border-gray-200 rounded-lg p-4">
        <AggregateCountItem
          :title="t('repeatAttendees')"
          :isLoading="loading"
          :count="sessionOverviewData?.current?.repeatAttendees"
          :previousCount="sessionOverviewData?.previous?.repeatAttendees"
        />
      </div>
      <div class="border border-gray-200 rounded-lg p-4">
        <AggregateCountItem
          :title="t('avgAttendance')"
          :isLoading="loading"
          :count="sessionOverviewData?.current?.avgAttendees"
          :previousCount="sessionOverviewData?.previous?.avgAttendees"
        />
      </div>
      <div class="border border-gray-200 rounded-lg p-4">
        <AggregateCountItem
          :title="t('avgConversion')"
          :isLoading="loading"
          :count="sessionOverviewData?.current?.avgConversionRate * 100 || 0"
          :previousCount="
            sessionOverviewData?.previous?.avgConversionRate * 100 || 0
          "
          :formatter="(c: number) => `${formatCount(c)}%`"
        />
      </div>
      <div class="border border-gray-200 rounded-lg p-4">
        <AggregateCountItem
          :title="t('sessions')"
          :isLoading="loading"
          :count="sessionOverviewData?.current?.sessions"
          :previousCount="sessionOverviewData?.previous?.sessions"
        />
      </div>
    </div>
  </UICard>
  <UICard>
    <div class="flex items-center space-x-2 mb-3">
      <UITextLgMedium class="text-gray-900">
        {{ t('sessionBreakdown') }}
      </UITextLgMedium>
    </div>
    <UIDataTable
      id="session-breakdown-table"
      :columns="sessionBreakdownColumns"
      :data="sessionBreakdownData"
      :pagination="pagination"
      :enableTextSearch="false"
      :loading="loading"
    />
  </UICard>
</template>
<style>
.hr-data-table-th__title {
  color: var(--gray-600);
  font-size: 12px;
}
</style>
