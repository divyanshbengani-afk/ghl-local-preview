<script name="RedirectDeleteModal" lang="ts" setup>
import { useEvent } from '@/composition/useEvent'
import { useVueI18n } from '@/plugin/vue-i18n'
import { EventService } from '@/service/EventService'
import { EventResponse } from '@/types/Events'
import { UIModal, UIModalFooter, UIModalHeader } from '@gohighlevel/ghl-ui'
import { ref } from 'vue'

const props = defineProps<{
  showDeleteModal: boolean
  selectedRowDetails?: EventResponse
}>()

const emit = defineEmits<{
  (e: 'closeModal'): void
  (e: 'success'): void
  (e: 'clearFunnelCache'): void
}>()

const t = useVueI18n()
const { sendNotification } = useEvent()
const processing = ref(false)

const submitCallback = async () => {
  try {
    processing.value = true
    await EventService.deleteEvent(props.selectedRowDetails._id)
    emit('clearFunnelCache')
    emit('success')
    emit('closeModal')
    sendNotification({
      title: t('event.deleteEvent'),
      description: t('event.eventDeletedDescriptionNotification'),
      type: 'success',
    })
  } catch (err) {
    console.error('Something went wrong while deleting funnel event!', err)
  } finally {
    processing.value = false
  }
}
</script>
<template>
  <UIModal :show="showDeleteModal">
    <template #header>
      <UIModalHeader
        type="error"
        :title="t('event.deleteEvent')"
        :description="t('event.deleteEventDescription')"
        @close="$emit('closeModal')"
        id="modal-header"
      >
      </UIModalHeader>
    </template>
    <!--  content goes here  -->
    <template #footer>
      <UIModalFooter
        :positiveText="t('common.delete')"
        :negativeText="t('common.cancel')"
        @positive-click="submitCallback"
        @negative-click="$emit('closeModal')"
        id="modal-footer"
        type="error"
        :loading="processing"
        :disabled="processing"
      >
      </UIModalFooter>
    </template>
  </UIModal>
</template>
