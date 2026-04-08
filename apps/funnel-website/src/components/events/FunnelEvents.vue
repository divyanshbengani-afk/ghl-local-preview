<script setup lang="ts">
import { DomainServices, cacheUpdateEvents } from '@/service/DomainService'
import { EventService } from '@/service/EventService'
import { Funnel, FunnelServices } from '@/service/FunnelService'
import { EventResponse } from '@/types/Events'
import { ref, watch } from 'vue'
import FunnelEventDeleteModal from './FunnelEventDeleteModal.vue'
import FunnelEventForm from './FunnelEventForm.vue'
import FunnelEventsTable from './FunnelEventTable.vue'

const showModal = ref(false)
const showDeleteModal = ref(false)
const selectedRowDetails = ref<EventResponse | undefined>(undefined)
const isLoading = ref(false)
const eventList = ref<EventResponse[]>([])

const props = defineProps<{
  funnel: Funnel
}>()

const limit = 10
const page = ref(1)
const totalEventCount = ref(0)
const fetchAllEvents = async () => {
  isLoading.value = true
  try {
    const { data } = await EventService.getAllEvents({
      funnelId: props.funnel._id,
      locationId: props.funnel.locationId,
      page: page.value,
      limit,
    })
    if (data.events.length === 0 && page.value > 1) {
      page.value--
      return
    }
    eventList.value = data.events
    totalEventCount.value = data.totalCount
  } catch (err) {
    console.error('Something went wrong while fetching funnel events!', err)
  } finally {
    isLoading.value = false
  }
}

const clearFunnelCache = async () => {
  if (!props.funnel?.domainId) return
  try {
    const { data: domain } = await FunnelServices.getByDomainId(
      props.funnel.domainId,
      props.funnel.locationId
    )

    if (domain?.data?.url) {
      await DomainServices.invalidateCache({
        event: cacheUpdateEvents.FUNNEL_SETTINGS,
        domains: [domain.data.url],
        locationId: props.funnel.locationId,
      })
    }
  } catch (error) {
    console.error('Error while clearing funnel cache', error)
  }
}

const closeModal = () => {
  showModal.value = false
  showDeleteModal.value = false
  selectedRowDetails.value = undefined
}

watch(page, fetchAllEvents, { immediate: true })
</script>

<template>
  <FunnelEventsTable
    :event-list="eventList"
    v-model:selected-row-details="selectedRowDetails"
    v-model:is-loading="isLoading"
    v-model:show-modal="showModal"
    v-model:show-delete-modal="showDeleteModal"
    v-model:page="page"
    :total-event-count="totalEventCount"
    :limit="limit"
  />
  <FunnelEventForm
    :show-modal="showModal"
    :selected-row-details="selectedRowDetails"
    :funnel-details="props.funnel"
    @close-modal="closeModal"
    @clear-funnel-cache="clearFunnelCache"
    @success="fetchAllEvents"
  />
  <FunnelEventDeleteModal
    :show-delete-modal="showDeleteModal"
    :selected-row-details="selectedRowDetails"
    @close-modal="closeModal"
    @clear-funnel-cache="clearFunnelCache"
    @success="fetchAllEvents"
  />
</template>

<style scoped></style>
