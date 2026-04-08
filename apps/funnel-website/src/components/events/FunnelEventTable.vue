<script setup lang="ts">
import {
  Edit02Icon,
  PlusIcon,
  Trash01Icon,
} from '@gohighlevel/ghl-icons/24/outline'
import {
  UIActionDropdown,
  UIButton,
  UIEmpty,
  UITable,
  UITag,
  UITextMdMedium,
  renderIcon,
} from '@gohighlevel/ghl-ui'
import { computed, h } from 'vue'

import { useVueI18n } from '@/plugin/vue-i18n'
import { getEventMappingLabel, EventResponse } from '@/types/Events'

const props = defineProps<{
  isLoading: boolean
  eventList: EventResponse[]
  selectedRowDetails?: EventResponse
  showModal: boolean
  showDeleteModal: boolean
  totalEventCount: number
  page: number
  limit: number
}>()

const emit = defineEmits<{
  (e: 'update:showModal', payload: boolean): void
  (e: 'update:showDeleteModal', payload: boolean): void
  (e: 'update:selectedRowDetails', payload: EventResponse): void
  (e: 'update:page', payload: number): void
}>()

const t = useVueI18n()
const eventMappingLabel = computed(() => getEventMappingLabel(t))

const columnsHeading = computed(() => [
  {
    title: t('event.pixelId'),
    key: 'pixelId',
    width: '20%',
  },
  {
    title: t('event.accessToken'),
    key: 'accessToken',
    width: '20%',
    render(row: EventResponse) {
      return row.accessToken
        ? `${row.accessToken.slice(0, 4)}*******${row.accessToken.slice(-4)}`
        : 'N/A'
    },
  },
  {
    title: t('event.trackingLevel'),
    key: 'level',
    width: '20%',
  },
  {
    title: t('event.trackedEvents'),
    key: 'events',
    width: '40%',
    render(row: EventResponse) {
      const labels = eventMappingLabel.value
      const content = row.events.slice(0, 2).map(event =>
        h(
          UITag,
          {
            class: 'mr-2',
            type: 'info',
            size: 'medium',
            round: true,
            bordered: true,
          },
          labels[event]
        )
      )
      return row.events.length > 2
        ? [
            ...content,
            h(
              UITag,
              {
                class: 'mr-2 mt-1',
                type: 'default',
                size: 'medium',
                round: true,
                bordered: true,
              },
              `+${row.events.length - 2}`
            ),
          ]
        : content
    },
  },
  {
    title: '',
    key: 'actions',
    render(row: EventResponse) {
      return h(
        UIActionDropdown,
        {
          options: [
            {
              label: t('common.edit'),
              key: 'edit',
              icon: renderIcon(Edit02Icon),
            },
            {
              label: t('common.delete'),
              key: 'delete',
              icon: renderIcon(Trash01Icon),
            },
          ],
          onSelect: (val: string) => {
            emit('update:selectedRowDetails', row)
            if (val === 'edit') {
              emit('update:showModal', true)
            } else if (val === 'delete') {
              emit('update:showDeleteModal', true)
            }
          },
          id: 'event-action',
        },
        {}
      )
    },
  },
])

const pageCount = computed(() => Math.ceil(props.totalEventCount / props.limit))
</script>

<template>
  <div>
    <div class="flex items-center justify-between pt-3 pb-3">
      <UITextMdMedium class="text-gray-800">{{
        t('event.tableHeaderForMeta')
      }}</UITextMdMedium>
      <UIButton
        id="add-security-header-button"
        @click="$emit('update:showModal', true)"
      >
        <PlusIcon class="w-4 h-4 mr-2" />
        {{ t('event.addEvent') }}
      </UIButton>
    </div>
    <UITable
      :columns="columnsHeading"
      :data="eventList"
      :loading="isLoading"
      :page-size="limit"
      :page="page"
      :page-count="pageCount"
      @update:page="(page:number) => emit('update:page', page)"
      :enable-text-search="false"
      id="events-table"
      :show-size-picker="false"
      :hide-border="false"
      :hide-cell-border="false"
      :hide-heading-border="false"
    >
      <template #empty>
        <UIEmpty
          id="funnel-event-list-empty"
          :title="t('event.emptyStateTitle')"
          :positiveText="t('event.addEvent')"
          @positiveClick="$emit('update:showModal', true)"
          :positiveIcon="PlusIcon"
        >
        </UIEmpty>
      </template>
    </UITable>
  </div>
</template>

<style scoped></style>
