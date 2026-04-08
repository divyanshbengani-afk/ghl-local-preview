<script setup lang="ts">
import { useEnableDomainPurchase } from '@/composition/useEnableDomainPurchase'
import { useTransferIn } from '@/composition/useTransferIn'
import { getDomainRenewalStatus } from '@/helper/utility'
import { useVueI18n } from '@/plugin/vue-i18n'
import { RENEWAL_STATUS } from '@/types/domain'
import { DomainHub } from '@/types/domain-hub'
import {
  AlertTriangleIcon,
  ArrowLeftIcon,
  CalendarIcon,
  CheckCircleIcon,
  InfoCircleIcon,
  LogIn01Icon,
  XCloseIcon,
} from '@gohighlevel/ghl-icons/24/outline'
import {
  UIButton,
  UIDisplaySmSemibold,
  UIHeader,
  UITag,
  UIText,
  UITextSmMedium,
} from '@gohighlevel/ghl-ui'
import dayjs from 'dayjs'
import { getDomainWithoutSuffix } from 'tldts'
import { computed, inject, onMounted, ref } from 'vue'
import UnavailabilityReasonModal from '../DomainTransfer/modals/UnavailabilityReasonModal.vue'
import AdditionalTldsInfoLoader from '../Reselling/AdditionalTldsInfoLoader.vue'
import PurchaseConsent from '../Reselling/PurchaseConsent.vue'

const emit = defineEmits<{
  (event: 'onShowHome'): void
  (event: 'onShowTransferInDomain', payload: DomainHub): void
}>()

const props = defineProps<{
  domainDetails: DomainHub
}>()

const {
  initializeBillingConfigs,
  showDomainPurchaseModal,
  showPurchaseDomainBtn,
} = useEnableDomainPurchase()
const emitter = inject<any>('emitter')
const showPurchaseModal = ref(false)
const isLoadingAdditionalTlds = ref(true)
const showCalloutBanner = ref(true)
const t = useVueI18n()

const additionalTldInfo = ref<{ tlds: string[]; totalPrice: number }>({
  tlds: [],
  totalPrice: 0,
})

const domainForPurchase = computed(() => {
  if (!props.domainDetails) return null
  return {
    name: props.domainDetails.domain,
  }
})
const domainWithoutSuffix = computed(() => {
  return getDomainWithoutSuffix(props.domainDetails.domain)
})

const formattedTlds = computed(() => {
  return additionalTldInfo.value.tlds.map(tld => `(.${tld})`).join(' + ')
})

const formattedPrice = computed(() => {
  return '$' + additionalTldInfo.value.totalPrice.toFixed(2)
})

const onBuyNow = () => {
  if (showDomainPurchaseModal.value) {
    emitter.emit('onShowEnableFeatureModal', true)
  } else {
    showPurchaseModal.value = true
  }
}

const handleAdditionalTlds = (data: { tlds: string[]; totalPrice: number }) => {
  additionalTldInfo.value = data
  isLoadingAdditionalTlds.value = false
}

const nativeDomainState = computed(() => {
  const active = props.domainDetails.resellingDetails?.expiryAt
    ? dayjs().isBefore(
        dayjs(props.domainDetails.resellingDetails.expiryAt).subtract(
          30,
          'days'
        )
      )
    : false

  const isExpiring = props.domainDetails.resellingDetails?.expiryAt
    ? dayjs().isBefore(dayjs(props.domainDetails.resellingDetails.expiryAt)) &&
      dayjs().isAfter(
        dayjs(props.domainDetails.resellingDetails.expiryAt).subtract(
          30,
          'days'
        )
      )
    : false

  const isExpired = props.domainDetails.resellingDetails?.expiryAt
    ? dayjs().isAfter(dayjs(props.domainDetails.resellingDetails.expiryAt))
    : false

  return {
    active,
    isExpiring,
    isExpired,
  }
})

const renewalStatus = computed(() => {
  return getDomainRenewalStatus(props.domainDetails.resellingDetails)
})

onMounted(async () => {
  await initializeBillingConfigs()
})

const formatDate = (date: Date) => {
  return dayjs(date).format('MMM DD, YYYY h:mm A')
}

// Transfer-In Logic
const {
  isFeatureEnabled,
  isDomainTransferEnabled,
  transferDomainState,
  handleShowTransferInDomain,
} = useTransferIn({
  domainDetails: props.domainDetails,
})
</script>

<template>
  <UIHeader id="domain-details" data-testid="domain-details-header">
    <template #header>
      <div class="flex items-center gap-5">
        <UIButton
          id="home"
          data-testid="back-to-home"
          type="default"
          size="medium"
          :disabled="false"
          :loading="false"
          :ghost="false"
          :quaternary="true"
          :circle="true"
          :text="false"
          @click="$emit('onShowHome')"
          :aria-label="t('domainHub.details.backToHomeAriaLabel')"
        >
          <ArrowLeftIcon
            class="w-6 h-6 stroke-primary-600"
            role="img"
            aria-hidden="true"
          />
        </UIButton>
        <UIDisplaySmSemibold
          class="text-gray-900"
          data-testid="domain-name"
          role="heading"
          aria-level="1"
          >{{ domainDetails.domain }}</UIDisplaySmSemibold
        >
        <UITag
          type="primary"
          size="medium"
          data-testid="domain-type"
          role="status"
          aria-live="polite"
          >{{
            domainDetails?.native
              ? t('internal', { domain: t('domain') })
              : t('external', { domain: t('domain') })
          }}</UITag
        >
        <UIButton
          v-if="
            isFeatureEnabled && isDomainTransferEnabled && !domainDetails.native
          "
          @click="handleShowTransferInDomain"
          class="ml-auto"
          data-testid="transfer-domain-in"
          id="transfer-domain-in"
          size="medium"
          type="primary"
          :aria-label="
            domainDetails.transferId
              ? t('domainTransfer.steps.approve')
              : t('transferIn')
          "
          :loading="transferDomainState.isCheckingEligibility"
        >
          <CheckCircleIcon
            v-if="domainDetails.transferId"
            class="w-5 h-5 mr-2"
            aria-hidden="true"
          />
          <LogIn01Icon v-else class="w-5 h-5 mr-2" aria-hidden="true" />
          <UIText id="transfer-domain-in-text" size="lg" weight="semibold">
            {{
              domainDetails.transferId
                ? t('domainTransfer.steps.approve')
                : t('transferIn')
            }}
          </UIText>
        </UIButton>
      </div>
    </template>
    <template #footer>
      <div
        class="border-y-[1px] py-2 flex divide-x-[1px] mb-3"
        data-testid="domain-info"
        role="region"
        :aria-label="t('domainHub.details.informationAriaLabel')"
        v-if="domainDetails?.resellingDetails"
      >
        <div class="flex gap-2 px-2">
          <UITextSmMedium>{{ t('status') }}:</UITextSmMedium>
          <UITag
            v-if="nativeDomainState.active"
            size="small"
            type="success"
            bordered
            data-testid="domain-status"
          >
            <div class="flex items-center gap-1">
              <div class="indicator active-indicator" aria-hidden="true" />
              {{ t('active') }}
            </div>
          </UITag>
          <UITag
            v-if="nativeDomainState.isExpiring"
            size="small"
            type="warning"
            bordered
            data-testid="domain-status"
          >
            <div class="flex items-center gap-1">
              <div class="indicator warning-indicator" aria-hidden="true" />
              {{ t('expiringSoon') }}
            </div>
          </UITag>
          <UITag
            v-if="nativeDomainState.isExpired"
            size="small"
            type="error"
            bordered
            data-testid="domain-status"
          >
            <div class="flex items-center gap-1">
              <div class="indicator expired-indicator" aria-hidden="true" />
              {{ t('expired') }}
            </div>
          </UITag>
        </div>
        <div
          class="flex items-center justify-between gap-3 px-2"
          data-testid="domain-dates"
        >
          <div class="flex items-center gap-2">
            <CalendarIcon class="w-4 h-4" role="img" aria-hidden="true" />
            <UITextSmMedium>{{ t('purchaseDate') }}:</UITextSmMedium>
            <UITextSmMedium class="text-gray-900" data-testid="purchase-date">{{
              formatDate(domainDetails?.resellingDetails?.registeredAt)
            }}</UITextSmMedium>
          </div>
          <div class="flex items-center gap-2">
            <UITextSmMedium>
              {{
                nativeDomainState.isExpired ? t('expiredOn') : t('expireOn')
              }}:
            </UITextSmMedium>

            <UITextSmMedium class="text-gray-900" data-testid="expiry-date">{{
              formatDate(domainDetails?.resellingDetails?.expiryAt)
            }}</UITextSmMedium>
          </div>

          <div
            v-if="renewalStatus === RENEWAL_STATUS.AUTO_RENEW_FAILED"
            class="flex items-center gap-2"
          >
            <div>
              <UITextSmMedium>{{ t('domainRenew.autoRenew') }}:</UITextSmMedium>
            </div>
            <div
              class="flex items-center gap-1 bg-error-50 rounded-xl px-2 py-1 max-w-max"
            >
              <div>
                <AlertTriangleIcon class="w-3 h-3 text-error-700" />
              </div>
              <div>
                <UITextSmMedium class="text-error-700">{{
                  t('domainRenew.failed')
                }}</UITextSmMedium>
              </div>
            </div>
          </div>

          <div
            class="flex items-center gap-2"
            v-if="
              domainDetails?.resellingDetails?.autoRenew &&
              renewalStatus !== RENEWAL_STATUS.AUTO_RENEW_FAILED
            "
            data-testid="renewal-date"
          >
            <div
              v-if="
                renewalStatus === RENEWAL_STATUS.FIRST_ATTEMPT_FAILED ||
                renewalStatus === RENEWAL_STATUS.SECOND_ATTEMPT_FAILED
              "
            >
              <AlertTriangleIcon
                class="w-4 h-4 text-gray-600"
                role="img"
                aria-hidden="true"
              />
            </div>
            <UITextSmMedium>{{ t('renewOn') }}:</UITextSmMedium>
            <UITextSmMedium class="text-gray-900">{{
              formatDate(domainDetails?.resellingDetails?.renewAt)
            }}</UITextSmMedium>
          </div>
        </div>
      </div>

      <AdditionalTldsInfoLoader v-if="isLoadingAdditionalTlds" />
      <div
        v-else-if="
          showPurchaseDomainBtn &&
          additionalTldInfo.tlds.length > 0 &&
          showCalloutBanner
        "
        class="flex items-center justify-start gap-2 px-3 py-[0.75rem] border border-primary-300 border-solid rounded-xl mb-8"
      >
        <div class="flex items-center justify-between w-full">
          <div class="flex items-center gap-2">
            <div>
              <InfoCircleIcon
                class="w-5 h-5 text-primary-700"
                role="img"
                aria-hidden="true"
              />
            </div>
            <div>
              <UITextSmNormal class="text-primary-700"
                ><span>{{ t('purchaseDomainSection.protectTld') }}</span>
                <span>{{
                  ' ' + domainWithoutSuffix + formattedTlds + ' '
                }}</span>
                <span
                  >{{ t('for') }} {{ formattedPrice }}.</span
                ></UITextSmNormal
              >
            </div>
            <div class="cursor-pointer" @click="onBuyNow">
              <UITextSmNormal
                class="font-semibold underline underline-offset-4 text-primary-700"
                >{{ t('buyNow') }}</UITextSmNormal
              >
            </div>
          </div>
          <div class="flex items-end justify-end">
            <XCloseIcon
              class="w-5 h-5 text-primary-700 cursor-pointer"
              role="img"
              aria-hidden="true"
              @click="showCalloutBanner = false"
            />
          </div>
        </div>
      </div>
    </template>
  </UIHeader>

  <PurchaseConsent
    v-if="domainForPurchase"
    :show-modal="showPurchaseModal"
    :domain-details="domainForPurchase"
    :hide-main-domain="true"
    @on-close="showPurchaseModal = false"
    @on-show-home="$emit('onShowHome')"
    @suggest-domain="$emit('onShowHome')"
    @on-additional-tlds="handleAdditionalTlds"
  />

  <UnavailabilityReasonModal
    v-model:show="transferDomainState.showUnavailabilityReasonModal"
    :domain="domainDetails.domain"
    :unavailabilityReason="transferDomainState.unavailabilityReason"
    :domainRegistrationDate="transferDomainState.domainRegistrationDate"
  />
</template>

<style scoped></style>
