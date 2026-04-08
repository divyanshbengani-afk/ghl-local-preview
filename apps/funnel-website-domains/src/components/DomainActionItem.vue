<script setup lang="ts">
import { useEvents } from '@/composition/useEvents'
import { getFunnelList } from '@/helper'
import AddEditDomainModal from '@/modals/AddEditDomainModal.vue'
import AddEditXmlSiteMapModal from '@/modals/AddEditXmlSiteMapModal.vue'
import DeleteDomainModal from '@/modals/DeleteDomainModal.vue'
import RedirectExistsModal from '@/modals/RedirectExistsModal.vue'
import { Domain } from '@/service/DomainService'
import { FunnelLookupServices } from '@/service/FunnelLookupService'
import { FunnelServices } from '@/service/FunnelService'
import { inject, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'

const { updateDomain, clearCache } = useEvents()
const showAddEditDomainModal = ref(false)
const showDeleteDomainModal = ref(false)
const showAddEditXmlModal = ref(false)
const showRedirectExistsModal = ref(false)
const selectedDomain = ref<Domain>(null)
const funnelStepsAvailable = ref([])
const isLoadingFunnelSteps = ref(false)
const route = useRoute()
const locationId = route?.params?.location_id ?? ''
const emitter = inject<any>('emitter')

const updateDomainDetails = async (domain: Domain) => {
  await updateDomain(domain)
  await clearCache({ event: 'edit', domain: domain.url })
  showAddEditDomainModal.value = false
  onSuccess()
}

const fetchFunnels = async () => {
  try {
    isLoadingFunnelSteps.value = true
    const { data } = await FunnelServices.fetchFunnels({
      locationId,
    })
    funnelStepsAvailable.value = getFunnelList(data.funnels)
  } catch (error) {
    console.error('Error in fetching funnels', error)
  } finally {
    isLoadingFunnelSteps.value = false
  }
}

const onSuccess = () => {
  emitter.emit('funnelDomainUpdated', selectedDomain.value.url)
}

onMounted(() => {
  fetchFunnels()

  emitter.on('showAddEditFunnelDomainModal', (domain: Domain) => {
    if (!domain) {
      return
    }
    selectedDomain.value = domain
    showAddEditDomainModal.value = true
  })

  emitter.on('showAddEditFunnelDomainXmlModal', (domain: Domain) => {
    if (!domain) {
      return
    }
    selectedDomain.value = domain
    showAddEditXmlModal.value = true
  })

  emitter.on('deleteFunnelDomain', async (domain: Domain) => {
    if (!domain) {
      return
    }
    selectedDomain.value = domain
    // Check if url redirects exists for this domain
    const { data } = await FunnelLookupServices.checkIfRedirectExistForDomain({
      locationId,
      domain: domain.url,
    })
    const redirectExists = data.exists
    if (redirectExists) {
      showRedirectExistsModal.value = true
      return
    }
    showDeleteDomainModal.value = true
  })
})

onBeforeUnmount(() => {
  emitter.off('showAddEditFunnelDomainModal')
  emitter.off('showAddEditFunnelDomainXmlModal')
  emitter.off('deleteFunnelDomain')
})
</script>

<template>
  <AddEditDomainModal
    :show="showAddEditDomainModal"
    :domain="selectedDomain"
    :funnelStepsAvailable="funnelStepsAvailable"
    :isLoadingFunnelSteps="isLoadingFunnelSteps"
    @update:success="updateDomainDetails"
    @closeModal="showAddEditDomainModal = false"
  />
  <AddEditXmlSiteMapModal
    :show="showAddEditXmlModal"
    :domain="selectedDomain"
    @update:success="showAddEditXmlModal = false"
    @update:show="showAddEditXmlModal = false"
  />
  <DeleteDomainModal
    :domain="selectedDomain"
    :show="showDeleteDomainModal"
    @success="onSuccess"
    @update:show="showDeleteDomainModal = false"
  />
  <RedirectExistsModal
    :show="showRedirectExistsModal"
    @update:show="showRedirectExistsModal = false"
  />
</template>

<style lang="scss" scoped></style>
