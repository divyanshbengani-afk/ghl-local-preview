<script setup lang="ts">
import { useVueI18n } from '@/plugin/vue-i18n'
import { TransferService } from '@/service/DomainTransferService'
import {
  AlertTriangleIcon,
  XCloseIcon,
} from '@gohighlevel/ghl-icons/24/outline'
import {
  UIButton,
  UIModal,
  UITextLgMedium,
  UITextSmMedium,
} from '@gohighlevel/ghl-ui'
import { ref } from 'vue'

const t = useVueI18n()

const props = defineProps<{
  show: boolean
  transferId?: string
}>()

const emit = defineEmits<{
  (e: 'update:show', value: boolean): void
  (e: 'confirm'): void
}>()

const isLoading = ref(false)

const handleConfirm = async () => {
  try {
    isLoading.value = true
    if (props.transferId) {
      await TransferService.resetTransferProcess(props.transferId)
    }
    emit('update:show', false)
    emit('confirm')
  } catch (error) {
    console.error(error)
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <UIModal
    :show="show"
    @update:show="value => $emit('update:show', value)"
    class="domain-unavailability-modal"
    role="alertdialog"
    aria-labelledby="progress-lost-title"
    aria-describedby="progress-lost-description"
  >
    <template #header>
      <div class="flex items-start justify-between w-full">
        <div class="flex items-start space-x-4">
          <div class="bg-amber-100 p-2 rounded-full" aria-hidden="true">
            <AlertTriangleIcon
              class="h-5 w-5 text-amber-700"
              aria-hidden="true"
            />
          </div>
          <div>
            <UITextLgMedium id="progress-lost-title" class="text-gray-900">
              {{ t('domainTransfer.progressLostAlert.title') }}
            </UITextLgMedium>
            <UITextSmMedium
              id="progress-lost-description"
              class="text-gray-500 mt-1"
            >
              {{ t('domainTransfer.progressLostAlert.description') }}
            </UITextSmMedium>
          </div>
        </div>
        <UIButton
          id="modal-close-button"
          circle
          text
          @click="$emit('update:show', false)"
          :aria-label="t('domainTransfer.progressLostAlert.closeAriaLabel')"
        >
          <template #icon>
            <XCloseIcon class="h-5 w-5 text-gray-500" aria-hidden="true" />
          </template>
        </UIButton>
      </div>
    </template>

    <div class="pt-5 flex justify-end">
      <UIButton
        id="domain-error-close-button"
        type="primary"
        :loading="isLoading"
        @click="handleConfirm"
        :aria-label="t('domainTransfer.progressLostAlert.confirmAriaLabel')"
      >
        {{ t('domainTransfer.progressLostAlert.confirmButton') }}
      </UIButton>
    </div>
  </UIModal>
</template>
