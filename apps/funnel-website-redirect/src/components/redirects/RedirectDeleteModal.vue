<script name="RedirectDeleteModal" lang="ts" setup>
import { useEvent } from '@/composition/useEvent'
import { useVueI18n } from '@/plugin/vue-i18n'
import { FunnelServices, RedirectResponse } from '@/service/FunnelService'
import { UIModal, UIModalFooter, UIModalHeader } from '@gohighlevel/ghl-ui'
import { ref } from 'vue'
const props = defineProps<{
  showModal: boolean
  redirectDetails?: RedirectResponse
}>()

const emit = defineEmits<{
  (e: 'update:showModal', payload: boolean): void
  (e: 'success'): void
}>()

const t = useVueI18n()
const { sendNotification, delay } = useEvent()
const processing = ref(false)
function hideModal() {
  emit('update:showModal', false)
}
const submitCallback = async () => {
  try {
    processing.value = true
    await FunnelServices.deleteRedirect(
      props.redirectDetails._id,
      props.redirectDetails.locationId
    )
    await delay(3000)
    emit('success')
    hideModal()
    sendNotification({
      title: t('deleteModalRedirectNotification'),
      description: `${props.redirectDetails.domain}${
        props.redirectDetails.path
      } ${t('hasBeenDeleted')}`,
      type: 'success',
    })
  } catch (err) {
    console.error('Something went wrong while deleting domain!', err)
  } finally {
    processing.value = false
  }
}
</script>
<template>
  <UIModal
    :show="showModal"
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
        :title="t('deleteTitle')"
        :description="`${t('deleteConfirmation')} ${redirectDetails.domain}${
          redirectDetails.path
        }?`"
        @close="hideModal"
        id="modal-header"
        data-testid="delete-modal-header"
        :aria-label="t('aria.deleteRedirectConfirmation')"
        role="heading"
        aria-level="2"
      >
      </UIModalHeader>
    </template>
    <template #footer>
      <UIModalFooter
        :positiveText="t('delete')"
        :negativeText="t('cancel')"
        @positive-click="submitCallback"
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
