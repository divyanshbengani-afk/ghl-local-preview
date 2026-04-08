<script setup lang="ts">
import { useDomainTransfer } from '@/composition/useDomainTransfer'
import { useVueI18n } from '@/plugin/vue-i18n'
import { HelpCircleIcon } from '@gohighlevel/ghl-icons/24/outline'
import {
  UIButton,
  UICard,
  UITextLgMedium,
  UITextMdMedium,
  UITextSmMedium,
} from '@gohighlevel/ghl-ui'
import { onMounted, ref } from 'vue'
import CloudflareProxyModal from '../modals/CloudflareProxyModal.vue'
import ManageScanOrImportDnsRecord from './ManageScanOrImportDnsRecord.vue'
import ScanOrImportDnsRecords from './ScanOrImportDnsRecords.vue'

defineProps<{
  domain: string
  locationId: string
  transferId: string
  nameServers: string[]
}>()

const emit = defineEmits<{
  (e: 'next-step'): void
  (e: 'prev-step'): void
}>()

const t = useVueI18n()
const { changeQueryParams } = useDomainTransfer()

const isRecordsScanCompleted = ref(false)

const showCloudflareModal = ref(false)
const isCloudflareModalTimerComplete = ref(false)

const handleScanOrImportComplete = () => {
  isRecordsScanCompleted.value = true
}

const handleOpenCloudflareModal = () => {
  showCloudflareModal.value = true
}

const handleCloudFlareModalTimerComplete = val => {
  isCloudflareModalTimerComplete.value = val
}

const handleBack = () => {
  if (isRecordsScanCompleted.value) {
    isRecordsScanCompleted.value = false
  } else {
    emit('prev-step')
  }
}

const handleNextStep = () => {
  emit('next-step')
}

const handleNeedHelp = () => {
  window.open(
    'https://help.leadconnectorhq.com/support/solutions/articles/155000005316-domain-transfer-in-review-dns-records',
    '_blank'
  )
}

onMounted(() => {
  changeQueryParams('transferDomainStep3')
})
</script>

<template>
  <div class="flex items-center w-full" data-testid="dns-records-step">
    <UICard class="w-full rounded-xl shadow-sm" data-testid="dns-records-card">
      <template #header>
        <div class="flex items-center justify-between">
          <UITextLgMedium
            tag="h2"
            class="text-gray-900"
            data-testid="dns-records-title"
          >
            {{ t('domainTransfer.flow.steps.reviewDnsRecords') }}
          </UITextLgMedium>
          <UIButton
            id="dns-need-help-btn"
            :text="true"
            @click="handleNeedHelp"
            data-testid="dns-help-button"
          >
            <HelpCircleIcon class="w-4 h-4 text-gray-600 mr-1" />
            <UITextSmMedium class="text-gray-600">
              {{ t('domainTransfer.needHelp') }}
            </UITextSmMedium>
          </UIButton>
        </div>
      </template>

      <UITextMdMedium class="text-gray-900 pb-4" data-testid="dns-domain-name">
        {{ domain }}
      </UITextMdMedium>

      <template v-if="!isRecordsScanCompleted">
        <ScanOrImportDnsRecords
          :domain="domain"
          :transfer-id="transferId"
          :name-servers="nameServers"
          @back="handleBack"
          @scan-complete="handleScanOrImportComplete"
          @open-cloudflare-modal="handleOpenCloudflareModal"
          @cloud-flare-modal-timer-complete="handleCloudFlareModalTimerComplete"
          @import-complete="handleScanOrImportComplete"
          data-testid="scan-import-dns-records"
          :is-cloudflare-modal-timer-complete="isCloudflareModalTimerComplete"
        />
      </template>
      <template v-else>
        <ManageScanOrImportDnsRecord
          :transfer-id="transferId"
          @back="handleBack"
          @next-step="handleNextStep"
          data-testid="manage-scan-import-dns-record"
        />
      </template>
    </UICard>
    <template v-if="showCloudflareModal">
      <CloudflareProxyModal
        v-model:show="showCloudflareModal"
        @cloudFlareModalTimerComplete="handleCloudFlareModalTimerComplete"
        :transfer-id="transferId"
      />
    </template>
  </div>
</template>

<style scoped></style>
