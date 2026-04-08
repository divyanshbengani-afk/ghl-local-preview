<script setup lang="ts">
import { useVueI18n } from '@/plugin/vue-i18n'
import { TransferService } from '@/service/DomainTransferService'
import {
  AlertTriangleIcon,
  LinkExternal01Icon,
  ScanIcon,
  Upload01Icon,
} from '@gohighlevel/ghl-icons/24/outline'
import {
  UIAlert,
  UIButton,
  UITag,
  UITextMdMedium,
  UITextSmMedium,
  UITextSmNormal,
  UIUpload,
} from '@gohighlevel/ghl-ui'
import { computed, ref, watch } from 'vue'

const props = defineProps<{
  domain: string
  transferId: string
  nameServers: string[]
  isCloudflareModalTimerComplete: boolean
}>()

const emit = defineEmits<{
  (e: 'back'): void
  (e: 'scan-complete'): void
  (e: 'import-complete'): void
  (e: 'open-cloudflare-modal'): void
  (e: 'cloudFlareModalTimerComplete', show: boolean): void
}>()

const t = useVueI18n()

const showAlert = ref(false)
const isUploading = ref(false)
const isScanning = ref(false)
const alertMessage = ref(t('domainTransfer.dnsRecords.uploadError'))

const handleFileChange = async (UploadFileInfo: any) => {
  const file = UploadFileInfo?.[0]

  if (file?.file) {
    try {
      isUploading.value = true

      const fileName = file.file.name
      if (!fileName.endsWith('.zone') && !fileName.endsWith('.txt')) {
        alertMessage.value = t('domainTransfer.dnsRecords.invalidFileFormat')
        showAlert.value = true
        return
      }
      const formData = new FormData()
      formData.append('bindFile', file.file)
      await TransferService.importRecordsFromBindFile(
        props.transferId,
        formData
      )

      emit('import-complete')
    } catch (error) {
      console.error('Error uploading zone file:', error)
      alertMessage.value =
        t('domainTransfer.dnsRecords.uploadError')
      showAlert.value = true
    } finally {
      isUploading.value = false
    }
  }
}

const handleScan = async () => {
  if (
    props.nameServers.some(ns => ns.includes('.ns.cloudflare.com')) &&
    !props.isCloudflareModalTimerComplete
  ) {
    emit('open-cloudflare-modal')
  } else {
    try {
      isScanning.value = true
      await TransferService.scanDomainForAllRecords(props.transferId)
      emit('cloudFlareModalTimerComplete', false)
      emit('scan-complete')
    } catch (error) {
      console.error('Error scanning DNS records:', error)
      showAlert.value = true
    } finally {
      isScanning.value = false
    }
  }
}

const isNameServersAtGoDaddy = computed(() =>
  props.nameServers.some(
    ns =>
      ns.includes('domaincontrol.com') ||
      ns.includes('godaddy.com') ||
      ns.includes('parkingcrew.net')
  )
)

const handleCloseAlert = () => {
  showAlert.value = false
}

const handleBack = () => emit('back')

// Watch for when Cloudflare modal timer completes and auto-trigger scan
watch(
  () => props.isCloudflareModalTimerComplete,
  (newValue, oldValue) => {
    // Only trigger scan when timer completes (false -> true), we have Cloudflare nameservers,
    if (
      newValue &&
      !oldValue &&
      props.nameServers.some(ns => ns.includes('.ns.cloudflare.com'))
    ) {
      handleScan()
    }
  }
)
</script>

<template>
  <div>
    <div class="flex flex-row gap-6">
      <div
        class="flex-1 bg-white rounded-xl border border-gray-200 p-6 flex flex-col gap-4 shadow-sm"
      >
        <div class="p-2 rounded-lg border border-gray-200 max-w-fit">
          <Upload01Icon class="w-6 h-6" />
        </div>
        <div class="flex items-center gap-2">
          <UITextMdMedium class="text-gray-900">
            {{ t('domainTransfer.dnsRecords.import') }}
          </UITextMdMedium>
          <UITag id="recommended-tag" type="info" size="small">
            {{ t('domainTransfer.dnsRecords.uploadRecommended') }}
          </UITag>
        </div>
        <UITextSmNormal class="text-gray-700">
          {{ t('domainTransfer.dnsRecords.uploadDescription') }}
          <a
            href="https://help.leadconnectorhq.com/support/solutions/articles/155000005316-domain-transfer-in-review-dns-records"
            target="_blank"
            data-testid="transfer-in-import-dns-records-learn-more-link"
            id="transfer-in-import-dns-records-learn-more-link"
            class="inline-flex items-center"
          >
            <UITextSmNormal
              class="text-primary-600 font-semibold inline-flex items-center gap-1"
            >
              {{ t('domainTransfer.learnMore') }}
              <LinkExternal01Icon class="w-4 h-4" />
            </UITextSmNormal>
          </a>
        </UITextSmNormal>

        <UIUpload
          id="dns-zone-upload"
          type="button"
          accept=".zone,.txt,.bind"
          @update:file-list="handleFileChange"
          :max="1"
          :multiple="false"
          :disabled="isUploading"
          :buttonProps="{
            type: 'primary',
            class: 'w-fit',
            loading: isUploading,
          }"
        >
          <template #buttonContent>
            <UITextSmMedium class="font-semibold">{{
              t('domainTransfer.dnsRecords.upload')
            }}</UITextSmMedium>
          </template>
        </UIUpload>

        <div
          v-if="isNameServersAtGoDaddy"
          class="flex justify-center items-center"
        >
          <img
            loading="lazy"
            src="https://cdn.apisystem.tech/domain/GoDaddyNameServers.gif"
            :alt="t('domainTransfer.dnsRecords.goDaddyImageAlt')"
            class="w-full rounded-lg border border-gray-200"
          />
        </div>

        <UIAlert
          v-if="showAlert"
          id="dns-error-alert"
          type="error"
          class="mx-6 mt-2"
          closable
          @close="handleCloseAlert"
        >
          <template #icon>
            <AlertTriangleIcon class="h-5 w-5" />
          </template>
          <template #content>
            <UITextSmMedium>
              {{ alertMessage }}
            </UITextSmMedium>
          </template>
        </UIAlert>
      </div>
      <div class="flex flex-col justify-center items-center">
        <span
          class="bg-gray-100 text-gray-700 text-sm font-medium px-3 py-1 rounded"
          >- {{ t('domainTransfer.or') }} -</span
        >
      </div>
      <div
        class="flex-1 bg-white rounded-xl border border-gray-200 p-6 flex flex-col gap-4 shadow-sm"
      >
        <div class="p-2 rounded-lg border border-gray-200 max-w-fit">
          <ScanIcon class="w-6 h-6" />
        </div>
        <UITextMdMedium class="text-gray-900">
          {{ t('domainTransfer.dnsRecords.autoScanRecords') }}
        </UITextMdMedium>
        <UITextSmNormal class="text-gray-700">
          {{ t('domainTransfer.dnsRecords.scanDescription') }}
        </UITextSmNormal>
        <UIButton
          id="dns-scan-btn"
          type="primary"
          class="w-fit"
          @click="handleScan"
          :loading="isScanning"
        >
          <UITextSmMedium class="font-semibold">{{
            t('domainTransfer.dnsRecords.scan')
          }}</UITextSmMedium>
        </UIButton>
      </div>
    </div>

    <div class="w-full flex justify-end items-center pt-5">
      <UIButton id="dns-back-btn" type="default" @click="handleBack">
        <UITextSmMedium class="font-semibold">{{
          t('domainTransfer.back')
        }}</UITextSmMedium>
      </UIButton>
    </div>
  </div>
</template>
