<script lang="ts" setup>
import { useEvents } from '@/composition/useEvents'
import { Domain, DomainServices } from '@/service/DomainService'
import { UIModal, UIModalFooter, UIModalHeader } from '@gohighlevel/ghl-ui'
import { inject, ref } from 'vue'
import { useVueI18n } from '../plugin/vue-i18n'
import { useRoute } from 'vue-router'

const props = defineProps<{
  show: boolean
  domain: Domain
}>()

const emit = defineEmits<{
  (e: 'update:show', payload: boolean): void
  (e: 'success'): void
}>()

const { sendNotification } = useEvents()
const processing = ref(false)
const { clearCache } = useEvents()
const route = useRoute()
const locationId = route?.params?.location_id ?? ''
const t = useVueI18n()

const hideModal = () => {
  emit('update:show', false)
}
const onSuccess = async () => {
  try {
    processing.value = true
    await clearCache({ event: 'delete', domain: props.domain.url })
    await DomainServices.deleteDomain({
      locationId,
      domainId: props.domain._id,
    })
    emit('success')
    hideModal()
  } catch (error) {
    console.error(error)
    sendNotification({
      title: t('errors.somethingWentWrong'),
      type: 'error',
    })
  } finally {
    processing.value = false
  }
}
</script>
<template>
  <UIModal
    :show="show"
    @update:show="hideModal"
    role="dialog"
    aria-modal="true"
    aria-labelledby="modal-title"
    id="delete-modal"
    data-testid="delete-modal"
  >
    <template #header>
      <UIModalHeader
        type="error"
        :title="t('common.delete') + ' ' + t('common.domain')"
        :description="t('modals.doYouWantToDelete', { item: domain.url })"
        @close="hideModal"
        id="modal-header"
        data-testid="delete-modal-header"
        :aria-label="t('aria.deleteDomainConfirmation')"
        role="heading"
        aria-level="2"
      >
      </UIModalHeader>
    </template>
    <template #footer>
      <UIModalFooter
        :positiveText="t('common.delete')"
        :negativeText="t('common.cancel')"
        @positive-click="onSuccess"
        @negative-click="hideModal"
        id="modal-footer"
        data-testid="delete-modal-footer"
        type="error"
        :loading="processing"
        :disabled="processing"
        :aria-label="t('aria.modalActions')"
      ></UIModalFooter>
    </template>
  </UIModal>
</template>
