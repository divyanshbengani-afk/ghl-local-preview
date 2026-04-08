<script setup lang="ts" name="DomainHubDomainRenewSettings">
import { useDomainRenewal } from '@/composition/useDomainRenewal'
import { formatDate, getDomainRenewalStatus } from '@/helper/utility'
import { useVueI18n } from '@/plugin/vue-i18n'
import { RENEWAL_STATUS } from '@/types/domain'
import { DomainHub } from '@/types/domain-hub'
import {
  AlertTriangleIcon,
  InfoCircleIcon,
} from '@gohighlevel/ghl-icons/24/outline'
import {
  UIButton,
  UISkeleton,
  UISwitch,
  UITextSmMedium,
  UITooltip
} from '@gohighlevel/ghl-ui'
import dayjs from 'dayjs'
import { computed, inject, onMounted, ref } from 'vue'
import DomainRenewalModal from './DomainRenewalModal.vue'

const emit = defineEmits<{
  (e: 'update:autoRenew', value: boolean): void
  (e: 'refreshDomainDetails'): void
}>()

const props = defineProps<{
  domainDetails: DomainHub | null
  isLoading: boolean
}>()

const t = useVueI18n()
const emitter = inject<any>('emitter')
const showRenewalModal = ref(false)

// Use the domain renewal composable
const {
  renewalPrice,
  renewalPeriod,
  priceLoading,
  isToggleDisabled,
  fetchRenewalRecords,
  handleAutoRenewChange,
} = useDomainRenewal(props.domainDetails)

onMounted(async () => {
  await fetchRenewalRecords()
})

const handleManualRenewal = () => {
  showRenewalModal.value = true
  emitter.emit('onShowDomainRenewalModal', {
    showModal: true,
    renewalPeriod: renewalPeriod.value,
    renewalPrice: renewalPrice.value,
  })
}

const handleRefreshDomainDetails = () => {
  emit('refreshDomainDetails')
}

const renewalStatus = computed(() => {
  return getDomainRenewalStatus(props.domainDetails.resellingDetails)
})

const showManualRenewalBtn = computed(() => {
  // Case 1: Auto-renew is OFF and date is before renewAt
  if (
    // we check for expiryAt instead of renewAt because when auto-renew is off, the renewAt is not set
    props.domainDetails?.resellingDetails?.expiryAt &&
    !props.domainDetails.resellingDetails.autoRenew &&
    dayjs().isBefore(
      dayjs(props.domainDetails.resellingDetails.expiryAt)
        .subtract(1, 'month')
        .subtract(7, 'days')
    )
  ) {
    return true
  }

  // Case 2: Renewal failed and date is before expiryAt
  if (
    props.domainDetails?.resellingDetails?.expiryAt &&
    renewalStatus.value === RENEWAL_STATUS.AUTO_RENEW_FAILED &&
    dayjs().isBefore(dayjs(props.domainDetails.resellingDetails.expiryAt))
  ) {
    return true
  }

  return false
})

const onAutoRenewChange = async (value: boolean) => {
  const success = await handleAutoRenewChange(value)
  if (success) {
    emit('update:autoRenew', value)
    emit('refreshDomainDetails')
  }
}
</script>

<template>
  <div>
    <div v-if="isLoading" class="flex items-center justify-center h-20">
      <div
        class="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary-500"
      ></div>
    </div>
    <div v-else class="space-y-6">
      <!-- Domain Renewal Section -->
        <div class="space-y-4">
          <div
            v-if="
              renewalStatus === RENEWAL_STATUS.AUTO_RENEW_FAILED ||
              dayjs().isAfter(
                dayjs(props.domainDetails?.resellingDetails?.expiryAt)
              )
            "
            class="flex items-center gap-1 bg-error-50 rounded-xl px-2 py-1 max-w-max"
          >
            <div>
              <AlertTriangleIcon class="w-3 h-3 text-error-700" />
            </div>
            <div>
              <UITextSmMedium class="text-error-700">{{
                t('domainRenew.autoRenewFailed')
              }}</UITextSmMedium>
            </div>
          </div>

          <div v-else>
            <div class="flex items-center gap-3">
              <div class="flex items-center gap-1">
                <UITextSmMedium class="text-gray-700">{{
                  t('autoRenew')
                }}</UITextSmMedium>
                <UITooltip class="max-w-[260px]" id="auto-renew-tooltip">
                  <template #trigger>
                    <InfoCircleIcon class="w-4 h-4 text-gray-400" />
                  </template>
                  {{ t('domainRenew.autoRenewTooltip') }}
                </UITooltip>
              </div>
              <UISwitch
                id="auto-renew-toggle"
                :value="props.domainDetails?.resellingDetails?.autoRenew"
                :disabled="isToggleDisabled"
                @update:value="onAutoRenewChange"
              />
            </div>

            <div>
              <div class="flex items-center my-2 text-gray-700">
                <template v-if="priceLoading">
                  <div class="flex items-center gap-2">
                    <UITextSmMedium
                      >{{ t('domainRenew.price') }}:</UITextSmMedium
                    >
                    <UISkeleton class="w-20 h-4 rounded-md" :animated="true" />
                  </div>
                </template>
                <template v-else>
                  <UITextSmMedium
                    >{{ t('domainRenew.price') }}: ${{ renewalPrice }} ({{
                      t('domainRenew.for')
                    }}
                    {{ renewalPeriod }} {{ t('year') }})</UITextSmMedium
                  >
                </template>
              </div>
              <div class="flex items-center text-gray-700">
                <UITextSmMedium
                  v-if="props.domainDetails?.resellingDetails?.autoRenew"
                  >{{ t('autoRenews') }}
                  :
                  {{
                    formatDate(props.domainDetails?.resellingDetails?.renewAt)
                  }}</UITextSmMedium
                >
                <UITextSmMedium v-else
                  >{{ t('expireOn') }}
                  :
                  {{
                    formatDate(props.domainDetails?.resellingDetails?.expiryAt)
                  }}</UITextSmMedium
                >
              </div>
            </div>

            <div
              v-if="
                (renewalStatus === RENEWAL_STATUS.FIRST_ATTEMPT_FAILED ||
                  renewalStatus === RENEWAL_STATUS.SECOND_ATTEMPT_FAILED) &&
                props.domainDetails?.resellingDetails?.autoRenew
              "
              class="flex items-center p-[16px] gap-3 bg-warning-25 mt-[1rem] rounded-xl border border-warning-300 border-solid"
            >
              <div>
                <AlertTriangleIcon class="w-5 h-5 text-warning-700" />
              </div>
              <div>
                <UITextSmMedium class="text-warning-700">{{
                  t('domainRenew.renewAttemptFailed', {
                    attempts: renewalStatus,
                  })
                }}</UITextSmMedium>
              </div>
            </div>
          </div>

          <div v-if="showManualRenewalBtn">
            <UIButton
              id="manual-renew-btn"
              type="primary"
              :text="true"
              class="text-primary-700"
              @click="handleManualRenewal"
            >
              <UITextSmMedium>{{
                t('domainRenew.renewManually')
              }}</UITextSmMedium>
            </UIButton>
          </div>
        </div>
    </div>
  </div>
  <DomainRenewalModal
    v-model="showRenewalModal"
    :domain-id="props.domainDetails?._id"
    :renewal-price="renewalPrice"
    :renewal-period="renewalPeriod"
    :domain-name="props.domainDetails?.domain"
    :expiry-date="props.domainDetails?.resellingDetails?.expiryAt"
    :location-id="props.domainDetails?.locationId"
    :company-id="props.domainDetails?.resellingDetails?.companyId"
    @refresh="handleRefreshDomainDetails"
  />
</template>

<style scoped>
.animate-spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
