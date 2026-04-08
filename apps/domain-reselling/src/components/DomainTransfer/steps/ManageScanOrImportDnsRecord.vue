<script setup lang="ts">
import { useVueI18n } from '@/plugin/vue-i18n'
import { DomainHub } from '@/types/domain-hub'
import { AlertTriangleIcon } from '@gohighlevel/ghl-icons/24/outline'
import {
  UIAlert,
  UIButton,
  UICheckbox,
  UITextSmMedium,
  UITextSmNormal,
} from '@gohighlevel/ghl-ui'
import { onBeforeMount, ref } from 'vue'
import DNSRecord from '../../DnsOperation/DNSRecord.vue'
import DNSRecordHelpVideo from '../modals/DNSRecordHelpVideo.vue'

const props = defineProps<{
  transferId: string
  currentProvider?: string
}>()

const emit = defineEmits<{
  (e: 'back'): void
  (e: 'next-step'): void
}>()

const t = useVueI18n()
const showVideoModal = ref(false)
const confirmRecordsChecked = ref(false)
const isConfirmationValid = ref(false)
const domainDetails = ref<DomainHub | null>(null)

const handleBack = () => {
  emit('back')
}

const handleContinue = () => {
  if (confirmRecordsChecked.value) {
    emit('next-step')
  } else {
    isConfirmationValid.value = false
  }
}

const handleConfirmation = (val: boolean) => {
  confirmRecordsChecked.value = val
  isConfirmationValid.value = true
}

onBeforeMount(() => {
  domainDetails.value = {
    _id: props.transferId,
  } as any
})
</script>

<template>
  <div>
    <!-- Alert with Instructions -->
    <UIAlert type="warning" id="dns-records-alert" :closable="false">
      <template #icon>
        <AlertTriangleIcon class="h-5 w-5" />
      </template>
      <template #content>
        <UITextSmMedium>
          <span
            v-html="
              t('domainTransfer.dnsRecords.scanAlertMessage', {
                startTag: '<b>',
                endTag: '</b>',
              })
            "
          />
        </UITextSmMedium>
      </template>
    </UIAlert>

    <!-- DNS Records Table -->
    <div class="mb-8 mt-4">
      <DNSRecord :domainDetails="domainDetails" :pending-zone="true" />
    </div>

    <!-- Confirmation Checkbox and Navigation -->
    <div class="flex flex-row items-center justify-between gap-4 pt-1">
      <div class="flex items-center">
        <UICheckbox
          id="confirm-records-checkbox"
          v-model:checked="confirmRecordsChecked"
          @update:checked="handleConfirmation"
          :status="isConfirmationValid ? undefined : 'error'"
        >
          <UITextSmNormal class="text-gray-700 mt-0.5">
            {{ t('domainTransfer.dnsRecords.confirmationMessage') }}
          </UITextSmNormal>
        </UICheckbox>
      </div>

      <div class="flex gap-3">
        <UIButton id="dns-records-back-btn" type="default" @click="handleBack">
          <UITextSmMedium class="font-semibold">{{
            t('domainTransfer.back')
          }}</UITextSmMedium>
        </UIButton>
        <UIButton
          id="dns-records-continue-btn"
          type="primary"
          @click="handleContinue"
          :disabled="!confirmRecordsChecked"
        >
          <UITextSmMedium class="font-semibold">{{
            t('continue')
          }}</UITextSmMedium>
        </UIButton>
      </div>
    </div>

    <DNSRecordHelpVideo v-model="showVideoModal" />
  </div>
</template>
