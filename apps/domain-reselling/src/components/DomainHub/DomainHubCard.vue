<script setup lang="ts">
import { useUtils } from '@/composition/useUtils'
import { getDomainRenewalStatus } from '@/helper/utility'
import { RENEWAL_STATUS } from '@/types/domain'
import { DomainHub } from '@/types/domain-hub'
import {
  AlertTriangleIcon,
  CheckCircleIcon,
  Loading02Icon,
  LogIn01Icon,
  Settings04Icon,
} from '@gohighlevel/ghl-icons/24/outline'

import { useDomainRenewal } from '@/composition/useDomainRenewal'
import { useTransferIn } from '@/composition/useTransferIn'
import { useVueI18n } from '@/plugin/vue-i18n'
import {
  UIButton,
  UICard,
  UITag,
  UITextLgMedium,
  UITextSmMedium,
  UITextSmNormal,
  UITextXsRegular,
  UITooltip,
} from '@gohighlevel/ghl-ui'
import dayjs from 'dayjs'
import { computed, inject, onMounted, ref } from 'vue'
import UnavailabilityReasonModal from '../DomainTransfer/modals/UnavailabilityReasonModal.vue'
import DomainRenewalModal from './DomainRenewalModal.vue'

const t = useVueI18n()
const emit = defineEmits<{
  (event: 'showDetails', payload: DomainHub): void
  (event: 'onShowTransferInDomain'): void
  (event: 'refresh'): void
}>()

const props = defineProps<{
  payload: DomainHub
  transferDomainEnabled: boolean
}>()

const { renewalPrice, renewalPeriod, fetchRenewalRecords } = useDomainRenewal(
  props.payload
)
const emitter = inject<any>('emitter')

const { domainActionRequired } = useUtils()
const { handleShowTransferInDomain, transferDomainState } = useTransferIn({
  domainDetails: props.payload,
})
const showRenewalModal = ref(false)

const connectedDomainInfo = computed(() => {
  const products =
    props.payload.connectedProducts?.filter(data => !data.isRootDomain) ?? []

  // Sort the products by updatedAt
  products.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )

  const uniqueSubDomain = Array.from(
    new Set(products.map(data => data.domain))
  ).map(domain => ({
    domain,
    _id: products.find(data => data.domain === domain)?._id,
  }))

  const leftOverSubDomainCount = Math.max(uniqueSubDomain.length - 2, 0)

  const leftOverSubDomainList = uniqueSubDomain.slice(2)

  return {
    subDomainList: uniqueSubDomain.slice(0, 2),
    leftOverSubDomainCount,
    leftOverSubDomainList,
  }
})

const connectedProductInfo = computed(() => {
  // Extract and flatten product details
  const nonRedirectProducts = props.payload.connectedProducts.filter(
    item => !item.isRedirect
  )
  const allProductKeys = nonRedirectProducts.flatMap(data =>
    Object.keys(data.connectedProductDetails || {})
  )
  // Get unique products
  const uniqueProducts = [...new Set(allProductKeys)]

  // Check if any product requires action
  const actionRequired = nonRedirectProducts.some(item =>
    domainActionRequired(item)
  )

  // Calculate products to display and leftovers
  const displayLimit = 3
  const productList = uniqueProducts.slice(0, displayLimit)
  const leftOverProductCount = Math.max(0, uniqueProducts.length - displayLimit)
  const leftOverProductList = uniqueProducts.slice(displayLimit)

  return {
    productList,
    leftOverProductCount,
    leftOverProductList,
    actionRequired,
  }
})

const nativeDomainState = computed(() => {
  const active = props.payload.resellingDetails?.expiryAt
    ? dayjs().isBefore(
        dayjs(props.payload.resellingDetails.expiryAt).subtract(30, 'days')
      )
    : false

  const isExpiring = props.payload.resellingDetails?.expiryAt
    ? dayjs().isBefore(dayjs(props.payload.resellingDetails.expiryAt)) &&
      dayjs().isAfter(
        dayjs(props.payload.resellingDetails.expiryAt).subtract(30, 'days')
      )
    : false

  const isExpired = props.payload.resellingDetails?.expiryAt
    ? dayjs().isAfter(dayjs(props.payload.resellingDetails.expiryAt))
    : false

  const isDomainRecoverable = props.payload.resellingDetails?.expiryAt
    ? dayjs().isAfter(props.payload.resellingDetails?.expiryAt) &&
      dayjs().isBefore(
        dayjs(props.payload.resellingDetails.expiryAt).add(28, 'days')
      )
    : false

  return {
    active,
    isExpiring,
    isExpired,
    isDomainRecoverable,
  }
})

const onShowTransferInDomain = async () => {
  if (props.payload.transferId) {
    emit('onShowTransferInDomain')
    return
  }
  await handleShowTransferInDomain()
}

const formatAutoRenew = (date: Date) => {
  return date ? dayjs(date).format('MMM DD, YYYY') : '-'
}

const renewalStatus = computed(() => {
  return getDomainRenewalStatus(props.payload.resellingDetails)
})

onMounted(async () => {
  if (nativeDomainState.value.isDomainRecoverable) {
    await fetchRenewalRecords()
  }
})

const isManageButtonDisabled = computed(() => {
  if (
    dayjs().isAfter(
      dayjs(props.payload?.resellingDetails?.expiryAt).add(28, 'days')
    )
  ) {
    return true
  }
  if (props.payload.native) {
    return !props.payload?.resellingDetails?.isVerified
  }
  return props.payload?.connectedProducts?.length === 0
})

const handleRefresh = () => {
  emit('refresh')
}

const handleMangeClick = () => {
  if (nativeDomainState.value.isDomainRecoverable) {
    showRenewalModal.value = true
    emitter.emit('onShowDomainRenewalModal', {
      showModal: true,
      renewalPeriod: renewalPeriod.value,
      renewalPrice: renewalPrice.value,
    })
    return
  }
  emit('showDetails', props.payload)
}
</script>

<template>
  <UICard
    class="h-[120px]"
    v-if="payload?._id"
    data-testid="domain-hub-card"
    role="article"
    :aria-label="t('domainHub.card.cardAriaLabel')"
  >
    <div class="grid w-full grid-cols-7 gap-4">
      <div
        class="flex items-center col-span-2 gap-4"
        data-testid="domain-status-section"
      >
        <div
          v-if="payload.native"
          data-testid="domain-status-indicator"
          role="status"
        >
          <Loading02Icon
            class="w-5 h-5 animate-spin"
            v-if="!payload.resellingDetails?.isVerified"
            :aria-label="t('domainHub.card.loadingAriaLabel')"
          />
          <UITooltip v-else placement="top">
            <template #trigger>
              <div
                v-if="nativeDomainState.active"
                class="w-3 h-3 rounded-full bg-success-500"
              />
              <div
                v-if="nativeDomainState.isExpiring"
                class="w-3 h-3 bg-orange-500 rounded-full"
              />
              <div
                v-if="nativeDomainState.isExpired"
                class="w-3 h-3 bg-red-500 rounded-full"
              />
            </template>
            {{
              nativeDomainState.active
                ? t('active')
                : nativeDomainState.isExpiring
                ? t('expiringSoon')
                : t('expired')
            }}
          </UITooltip>
        </div>
        <div class="flex flex-col w-full gap-2" data-testid="domain-info">
          <div class="flex items-center gap-1">
            <UITextLgMedium
              class="text-gray-900 truncate"
              role="heading"
              aria-level="2"
            >
              {{ payload.domain }}
            </UITextLgMedium>
            <UITooltip
              v-if="renewalStatus || connectedProductInfo?.actionRequired"
            >
              <template #trigger>
                <AlertTriangleIcon
                  class="w-4 h-4 stroke-warning-500"
                  role="img"
                  :aria-label="t('domainHub.card.warningAriaLabel')"
                />
              </template>
              <UITextSmNormal>{{
                renewalStatus === RENEWAL_STATUS.AUTO_RENEW_FAILED
                  ? t('domainRenew.autoRenewFailed')
                  : renewalStatus === RENEWAL_STATUS.FIRST_ATTEMPT_FAILED
                  ? t('domainHub.card.firstAttemptAutoRenewFailed', {
                      message: t('domainRenew.autoRenewFailed'),
                    })
                  : renewalStatus === RENEWAL_STATUS.SECOND_ATTEMPT_FAILED
                  ? t('domainHub.card.secondAttemptAutoRenewFailed', {
                      message: t('domainRenew.autoRenewFailed'),
                    })
                  : t('actionRequiredDescription')
              }}</UITextSmNormal>
            </UITooltip>
          </div>

          <div v-if="payload.native" class="flex flex-col gap-1">
            <template v-if="payload.resellingDetails.autoRenew">
              <UITextSmNormal class="text-gray-500"
                >{{ t('renewOn') }}:
                {{
                  formatAutoRenew(payload.resellingDetails.renewAt)
                }}</UITextSmNormal
              >
            </template>
            <template v-else>
              <UITextSmNormal
                v-if="!nativeDomainState.isExpired"
                class="text-gray-500"
              >
                {{ t('expireOn') }}:
                {{ formatAutoRenew(payload.resellingDetails.expiryAt) }}
              </UITextSmNormal>
              <UITextSmNormal v-else class="text-gray-500">
                {{ t('expiredOn') }}:
                {{ formatAutoRenew(payload.resellingDetails.expiryAt) }}
              </UITextSmNormal>
            </template>
            <UITextSmNormal class="text-gray-500"
              >{{ t('autoRenews') }}:
              {{
                payload.resellingDetails.autoRenew ? t('on') : t('off')
              }}</UITextSmNormal
            >
          </div>
          <div v-else-if="payload.provider" class="flex flex-col gap-1">
            <UITextXsRegular
              class="w-full text-gray-500 truncate whitespace-nowrap"
            >
              {{ t('dnsManaged', { provider: payload.provider }) }}
            </UITextXsRegular>
          </div>
        </div>
      </div>
      <div
        class="flex flex-col w-full col-span-2 gap-2"
        data-testid="subdomains-section"
        role="region"
        :aria-label="t('subDomains')"
      >
        <UITextSmMedium class="text-gray-500">{{
          t('subDomains')
        }}</UITextSmMedium>
        <div class="flex flex-col gap-1">
          <template v-if="connectedDomainInfo?.subDomainList?.length">
            <UITextSmMedium
              v-for="(domain, index) in connectedDomainInfo.subDomainList"
              :key="domain._id"
              class="text-gray-700 truncate"
              >{{ domain.domain }}

              <UITooltip
                placement="bottom"
                v-if="
                  connectedDomainInfo.leftOverSubDomainCount !== 0 &&
                  index === 1
                "
              >
                <template #trigger>
                  <UITag
                    class="inline-block"
                    type="default"
                    :closable="false"
                    size="small"
                    :round="true"
                    :bordered="true"
                    groupPosition="left"
                  >
                    +{{ connectedDomainInfo.leftOverSubDomainCount }}
                  </UITag>
                </template>
                <UITextSmNormal
                  v-for="domain in connectedDomainInfo.leftOverSubDomainList"
                  :key="domain._id"
                  >{{ domain.domain }}</UITextSmNormal
                >
              </UITooltip>
            </UITextSmMedium>
          </template>
          <template v-else>
            <UITextSmMedium class="text-gray-500">{{
              t('none')
            }}</UITextSmMedium>
          </template>
        </div>
      </div>
      <div
        class="flex flex-col col-span-2 gap-2"
        data-testid="connected-products-section"
        role="region"
        :aria-label="t('connectedProducts')"
      >
        <UITextSmMedium class="text-gray-500">{{
          t('connectedProducts')
        }}</UITextSmMedium>
        <div
          v-if="connectedProductInfo?.productList?.length"
          class="flex flex-wrap gap-2"
        >
          <UITag
            v-for="product in connectedProductInfo?.productList"
            :key="product"
            type="default"
            :closable="false"
            size="medium"
            :round="true"
            :bordered="true"
            groupPosition="left"
          >
            {{ t(product) }}
          </UITag>
          <UITooltip
            v-if="connectedProductInfo?.leftOverProductCount !== 0"
            placement="bottom"
          >
            <template #trigger>
              <UITag
                class="inline-block"
                type="default"
                :closable="false"
                size="medium"
                :round="true"
                :bordered="true"
                groupPosition="left"
              >
                +{{ connectedProductInfo?.leftOverProductCount }}
              </UITag>
            </template>
            <UITextSmNormal
              v-for="product in connectedProductInfo?.leftOverProductList"
              :key="product"
              >{{ t(product) }}</UITextSmNormal
            >
          </UITooltip>
        </div>
        <template v-else>
          <UITextSmMedium class="text-gray-500">{{ t('none') }}</UITextSmMedium>
        </template>
      </div>
      <div
        class="col-span-1"
        data-testid="actions-section"
        role="region"
        :aria-label="t('domainHub.card.actionsAriaLabel')"
      >
        <div class="flex flex-col items-end gap-1">
          <UIButton
            class="w-[160px]"
            @click="handleMangeClick"
            data-testid="manage-domain-hub"
            id="manage-domain"
            size="medium"
            type="tertiary"
            :disabled="isManageButtonDisabled"
            :loading="false"
            :ghost="false"
            :quaternary="false"
            :circle="false"
            :text="false"
            :linkGray="undefined"
            :aria-label="t('manage')"
          >
            <Settings04Icon class="w-5 h-5 mx-2" aria-hidden="true" />
            {{ t('manage') }}
          </UIButton>
          <UIButton
            v-if="transferDomainEnabled && !payload.native"
            @click="onShowTransferInDomain"
            class="w-[160px]"
            :data-testid="
              payload.transferId ? 'approve-transfer-in' : 'transfer-domain-in'
            "
            :id="
              payload.transferId ? 'approve-transfer-in' : 'transfer-domain-in'
            "
            size="medium"
            type="primary"
            :aria-label="
              payload.transferId
                ? t('domainTransfer.steps.approve')
                : t('transferIn')
            "
            :loading="transferDomainState.isCheckingEligibility"
          >
            <CheckCircleIcon
              v-if="payload.transferId"
              class="w-5 h-5 mr-2"
              aria-hidden="true"
            />
            <LogIn01Icon v-else class="w-5 h-5 mr-2" aria-hidden="true" />
            {{
              payload.transferId
                ? t('domainTransfer.steps.approve')
                : t('transferIn')
            }}
          </UIButton>
        </div>
      </div>
    </div>
  </UICard>
  <UnavailabilityReasonModal
    v-model:show="transferDomainState.showUnavailabilityReasonModal"
    :domain="payload.domain"
    :unavailabilityReason="transferDomainState.unavailabilityReason"
    :domainRegistrationDate="transferDomainState.domainRegistrationDate"
  />
  <DomainRenewalModal
    v-model="showRenewalModal"
    :domain-id="props.payload?._id"
    :renewal-price="renewalPrice"
    :renewal-period="renewalPeriod"
    :domain-name="props.payload?.domain"
    :expiry-date="props.payload?.resellingDetails?.expiryAt"
    :location-id="props.payload?.locationId"
    :company-id="props.payload?.resellingDetails?.companyId"
    @refresh="handleRefresh"
    :is-recoverable="nativeDomainState.isDomainRecoverable"
  />
</template>

<style scoped></style>
