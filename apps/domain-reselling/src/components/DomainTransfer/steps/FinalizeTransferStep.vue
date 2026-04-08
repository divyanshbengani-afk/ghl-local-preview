<script setup lang="ts">
import { useDomainTransfer } from '@/composition/useDomainTransfer'
import { useEvent } from '@/composition/useEvent'
import { useVueI18n } from '@/plugin/vue-i18n'
import {
  DomainInfoResponse,
  TransferService,
} from '@/service/DomainTransferService'
import {
  HelpCircleIcon,
  LinkExternal01Icon,
} from '@gohighlevel/ghl-icons/24/outline'
import {
  UIButton,
  UICard,
  UITextLgMedium,
  UITextMdMedium,
  UITextMdNormal,
  UITextSmMedium,
  UITextSmNormal,
} from '@gohighlevel/ghl-ui'
import { onMounted, ref } from 'vue'
import TransferErrorModal from '../modals/TransferErrorModal.vue'
import DomainTransferTable from './DomainTransferTable.vue'

const t = useVueI18n()
const { changeQueryParams } = useDomainTransfer()

interface FinalizeTransferProps {
  domain: string
  transferId: string
  locationId: string
}

const props = defineProps<FinalizeTransferProps>()

const emit = defineEmits<{
  'next-step': []
  'prev-step': []
}>()

const { sendNotification } = useEvent()
const { checkDomainTransferConditions, fetchDomainInfo } = useDomainTransfer()
const isLoading = ref<boolean>(false)
const isRefreshingLockedStatus = ref<boolean>(false)
const transferDetails = ref<DomainInfoResponse>({
  domainName: props.domain,
  registrar: '-',
  expiry: '-',
  newExpiry: '-',
  transferFee: 0,
  registerDate: '-',
  registrarLink: '',
})
const showErrorModal = ref<boolean>(false)
const isLocked = ref<boolean>(true)
// eslint-disable-next-line @platform-ui/eslint-custom-rules/no-untranslated-template-properties
const errorType = ref<'domain-lock' | 'auth-code'>('domain-lock')
const loadTransferDetails = async (): Promise<void> => {
  isLoading.value = true
  try {
    const [domainInfo, lockedResponse] = await Promise.all([
      fetchDomainInfo(props.domain),
      checkDomainTransferConditions({
        domain: props.domain,
        checkZone: true,
      }),
    ])
    transferDetails.value = domainInfo
    isLocked.value = lockedResponse?.isLocked ?? true
  } catch (err: any) {
    console.error('Error loading transfer details:', err)
  } finally {
    isLoading.value = false
  }
}

const initiateTransfer = async (authCode: string): Promise<void> => {
  try {
    await TransferService.initiateTransferDomain({
      domainId: props.transferId,
      locationId: props.locationId,
      authCode,
      years: 1,
    })
    emit('next-step')
  } catch (error) {
    sendNotification({
      type: 'error',
      title: error?.response?.data?.message ?? t('transferDomainErrorMessage'),
    })
  }
}

const finalizeTransfer = async (authCode: string): Promise<void> => {
  isLoading.value = true

  try {
    await refreshLockedStatus()

    if (isLocked.value) {
      errorType.value = 'domain-lock'
      showErrorModal.value = true
      return
    }

    const encodedAuthCode = btoa(authCode)
    const transferConditions = await checkDomainTransferConditions({
      domain: props.domain,
      authCode: encodedAuthCode,
      checkZone: true,
    })

    if (transferConditions?.transferrable) {
      await initiateTransfer(encodedAuthCode)
    } else {
      errorType.value = 'auth-code'
      showErrorModal.value = true
    }
  } catch (err) {
    console.error('Error finalizing transfer:', err)
    showErrorModal.value = true
  } finally {
    isLoading.value = false
  }
}

const refreshLockedStatus = async () => {
  try {
    isRefreshingLockedStatus.value = true
    const lockedResponse = await checkDomainTransferConditions({
      domain: props.domain,
      checkZone: true,
    })
    isLocked.value = lockedResponse?.isLocked ?? true
  } catch (err) {
    console.error('Error refreshing locked status:', err)
  } finally {
    isRefreshingLockedStatus.value = false
  }
}

const openHelp = (): void => {
  window.open(
    'https://help.leadconnectorhq.com/support/solutions/articles/155000005317-domain-transfer-in-finalize-transfer',
    '_blank'
  )
}

onMounted(() => {
  loadTransferDetails()
  changeQueryParams('transferDomainStep4')
})
</script>

<template>
  <div class="finalize-transfer-step" data-testid="finalize-transfer-step">
    <UICard data-testid="finalize-transfer-card">
      <div>
        <div class="flex items-center justify-between mb-4">
          <UITextLgMedium
            tag="h2"
            class="text-gray-900"
            data-testid="finalize-transfer-title"
          >
            {{ t('domainTransfer.steps.finalize') }}
          </UITextLgMedium>
          <UIButton
            id="dns-need-help-btn"
            :text="true"
            @click="openHelp"
            data-testid="finalize-help-button"
          >
            <HelpCircleIcon class="w-4 h-4 text-gray-600 mr-1" />
            <UITextSmMedium class="text-gray-600">
              {{ t('domainTransfer.needHelp') }}
            </UITextSmMedium>
          </UIButton>
        </div>

        <div
          class="transfer-details flex flex-col gap-4"
          data-testid="transfer-details-container"
        >
          <!-- Step 1 -->
          <div class="flex gap-1.5" data-testid="finalize-step-1">
            <div class="w-5">
              <UITextMdNormal class="text-gray-900 font-normal"
                >1:</UITextMdNormal
              >
            </div>
            <div class="flex-1 space-y-1">
              <UITextMdMedium class="text-gray-900">
                {{ t('domainTransfer.steps.loginToRegistrar') }}
              </UITextMdMedium>
              <UITextSmNormal class="text-gray-500">
                {{ t('domainTransfer.steps.loginToRegistrarDescription') }}
              </UITextSmNormal>
            </div>
          </div>

          <!-- Step 2 -->
          <div class="flex gap-1.5" data-testid="finalize-step-2">
            <div class="w-5">
              <UITextMdNormal class="text-gray-900 font-normal"
                >2:</UITextMdNormal
              >
            </div>
            <div class="flex-1 space-y-1">
              <div class="flex items-center">
                <UITextMdMedium class="text-gray-900">
                  {{ t('domainTransfer.steps.disableDNSSEC') }}
                </UITextMdMedium>
                <a
                  href="https://help.leadconnectorhq.com/support/solutions/articles/155000005317-domain-transfer-in-finalize-transfer#Disable-DNSSEC-and-Whois-Privacy"
                  target="_blank"
                  class="ml-1 text-blue-600 flex items-center gap-1 font-bold no-underline hover:no-underline"
                  data-testid="dnssec-learn-more"
                >
                  <UITextSmMedium class="text-blue-600 underline">
                    {{ t('domainTransfer.learnMore') }}
                  </UITextSmMedium>
                  <LinkExternal01Icon class="h-4 w-4 text-blue-600" />
                </a>
              </div>
              <UITextSmNormal class="text-gray-500">
                {{ t('domainTransfer.steps.disableDNSSECDescription') }}
              </UITextSmNormal>
            </div>
          </div>

          <!-- Step 3 -->
          <div class="flex gap-1.5" data-testid="finalize-step-3">
            <div class="w-5">
              <UITextMdNormal class="text-gray-900 font-normal"
                >3:</UITextMdNormal
              >
            </div>
            <div class="flex-1 space-y-1">
              <div class="flex items-center">
                <UITextMdMedium class="text-gray-900">
                  {{ t('domainTransfer.steps.unlockDomain') }}
                </UITextMdMedium>
                <a
                  href="https://help.leadconnectorhq.com/support/solutions/articles/155000005317-domain-transfer-in-finalize-transfer#Unlocking-Your-Domain-From-Your-Current-Registrar"
                  target="_blank"
                  class="ml-1 text-blue-600 flex items-center gap-1 font-bold no-underline hover:no-underline"
                  data-testid="unlock-domain-learn-more"
                >
                  <UITextSmMedium class="text-blue-600 underline">
                    {{ t('domainTransfer.learnMore') }}
                  </UITextSmMedium>
                  <LinkExternal01Icon class="h-4 w-4 text-blue-600" />
                </a>
              </div>
              <UITextSmNormal class="text-gray-500">
                {{ t('domainTransfer.steps.unlockDomainDescription') }}
              </UITextSmNormal>
            </div>
          </div>

          <!-- Step 4 -->
          <div class="flex gap-1.5" data-testid="finalize-step-4">
            <div class="w-5">
              <UITextMdNormal class="text-gray-900 font-normal"
                >4:</UITextMdNormal
              >
            </div>
            <div class="flex-1 space-y-1">
              <div class="flex items-center">
                <UITextMdMedium class="text-gray-900">
                  {{ t('domainTransfer.steps.requestAuthCode') }}
                </UITextMdMedium>
                <a
                  href="https://help.leadconnectorhq.com/support/solutions/articles/155000005317-domain-transfer-in-finalize-transfer#Auth-Code-Entry"
                  target="_blank"
                  class="ml-1 text-blue-600 flex items-center gap-1 font-bold no-underline hover:no-underline"
                  data-testid="auth-code-learn-more"
                >
                  <UITextSmMedium class="text-blue-600 underline">
                    {{ t('domainTransfer.learnMore') }}
                  </UITextSmMedium>
                  <LinkExternal01Icon class="h-4 w-4 text-blue-600" />
                </a>
              </div>
              <UITextSmNormal class="text-gray-500">
                {{ t('domainTransfer.steps.requestAuthCodeDescription') }}
              </UITextSmNormal>

              <!-- Domain Details Table Component -->
              <DomainTransferTable
                :domain="props.domain"
                :registrar="transferDetails?.registrar"
                :transfer-fee="transferDetails?.transferFee"
                :registrar-link="transferDetails?.registrarLink"
                :is-locked="isLocked"
                :is-refreshing-locked-status="isRefreshingLockedStatus"
                :is-loading="isLoading"
                @refresh-locked-status="refreshLockedStatus"
                @prev-step="emit('prev-step')"
                @finalize="finalizeTransfer"
                data-testid="domain-transfer-table"
              />
            </div>
          </div>
        </div>
      </div>
    </UICard>

    <!-- Error Modal Component -->
    <TransferErrorModal
      :error-type="errorType"
      :show="showErrorModal"
      @update:show="value => (showErrorModal = value)"
      data-testid="transfer-error-modal"
    />
  </div>
</template>

<style scoped>
.loading-spinner {
  border-top-color: transparent;
}
</style>
