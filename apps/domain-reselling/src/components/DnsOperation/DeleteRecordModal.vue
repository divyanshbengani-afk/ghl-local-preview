<script lang="ts" setup>
import { useEvent } from '@/composition/useEvent'
import { useVueI18n } from '@/plugin/vue-i18n'
import { DomainService } from '@/service/DomainService'
import { DnsRecord } from '@/types/domain'
import { DomainHub } from '@/types/domain-hub'
import { CheckDone01Icon } from '@gohighlevel/ghl-icons/24/outline'
import { UIModal, UIModalFooter, UIModalHeader } from '@gohighlevel/ghl-ui'
import { ref } from 'vue'

const props = defineProps<{
  domainDetails: DomainHub
  recordDetails?: DnsRecord
  pendingZone?: boolean
  showModal: boolean
}>()

const emit = defineEmits<{
  (e: 'onClose'): void
  (e: 'onSuccess'): void
}>()

const { sendNotification } = useEvent()
const t = useVueI18n()
const loading = ref(false)
const onDeleteRecord = async () => {
  try {
    loading.value = true
    await DomainService.deleteRecord(
      props.domainDetails._id,
      props.recordDetails.id,
      props.pendingZone || false
    )
    sendNotification({
      type: 'success',
      title: t('recordDeletedSuccessfulMessage'),
    })
    emit('onSuccess')
  } catch (e) {
    sendNotification({
      type: 'error',
      title: t('somethingWentWrongErrorMessage'),
    })
    console.error(e)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <UIModal
    :show="showModal"
    id="delete-record-modal"
    data-testid="delete-record-modal"
    role="dialog"
    aria-labelledby="delete-record-header-title"
    aria-describedby="delete-record-description"
  >
    <template #header>
      <UIModalHeader
        v-if="recordDetails"
        id="delete-record-header"
        data-testid="delete-record-header"
        type="error"
        :title="t('deleteRecord', { domain: recordDetails.name })"
        :description="t('deleteRecordConfirmation')"
        :icon="CheckDone01Icon"
        @close="emit('onClose')"
      >
      </UIModalHeader>
    </template>
    <template #footer>
      <UIModalFooter
        :positiveText="t('delete')"
        :negativeText="t('cancel')"
        :loading="loading"
        @positive-click="onDeleteRecord"
        @negative-click="emit('onClose')"
        id="delete-record-footer"
        data-testid="delete-record-footer"
        type="error"
        :aria-label="t('dnsOperation.modalActionsAriaLabel')"
      >
      </UIModalFooter>
    </template>
  </UIModal>
</template>
