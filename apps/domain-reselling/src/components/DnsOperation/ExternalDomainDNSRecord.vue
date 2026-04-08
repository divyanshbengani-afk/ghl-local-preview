<script setup lang="ts">
import { DomainHub } from '@/types/domain-hub'
import {
  CheckCircleIcon,
  CheckIcon,
  LogIn01Icon,
} from '@gohighlevel/ghl-icons/24/outline'

import { useTransferIn } from '@/composition/useTransferIn'
import { useVueI18n } from '@/plugin/vue-i18n'
import {
  UIButton,
  UICard,
  UIText,
  UITextSmMedium,
  UITextSmNormal,
} from '@gohighlevel/ghl-ui'
import UnavailabilityReasonModal from '../DomainTransfer/modals/UnavailabilityReasonModal.vue'

const t = useVueI18n()

const emit = defineEmits<{
  (event: 'onShowTransferInDomain', payload: DomainHub): void
}>()

const props = defineProps<{
  domainDetails: DomainHub
}>()

const benefits = [
  { translationKey: 'domainTransfer.benefits.hassleFree' },
  { translationKey: 'domainTransfer.benefits.noSubscriptionTimeLost' },
  { translationKey: 'domainTransfer.benefits.fixedRenewalCosts' },
  { translationKey: 'domainTransfer.benefits.allUnderOneRoof' },
  { translationKey: 'domainTransfer.benefits.seamlessConnection' },
  { translationKey: 'domainTransfer.benefits.freeSSL' },
  { translationKey: 'purchaseDomainSection.freeDDoSProtection' },
]

// Transfer-In Logic - Using Composable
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
  <div class="flex flex-col gap-4 text-gray-900">
    <!-- Heading -->
    <UIText
      id="dns-records-title"
      size="3xl"
      weight="semibold"
      data-testid="dns-records-title"
      role="heading"
      aria-level="2"
    >
      {{ t('dnsRecords') }}
    </UIText>
    <!-- Card Container -->
    <UICard class="rounded-xl px-8 py-[72px] want-to-manage-dns-records-card">
      <div class="flex gap-14">
        <!-- Left Column (Image) -->
        <div class="flex flex-col w-3/10">
          <img 
            key="data-storage" 
            src="../../../assets/svg/data-storage-77_2.svg" 
            :alt="t('transferOut.accessibility.dataStorage')" 
            class="object-fit m-auto w-[233px] h-[152px]" 
          />
        </div>
        <!-- Right Column (Benefits) -->
        <div class="flex flex-col w-7/10">
          <UIText size="2xl" weight="semibold" id="dns-records-heading">
            {{ t('domainTransfer.dnsRecords.wantToManageDnsRecords') }}
          </UIText>
          <UITextSmNormal class="text-gray-600">
            {{ t('domainTransfer.dnsRecords.transferInDescription') }}
          </UITextSmNormal>
          <!-- Benefits List -->
          <div class="flex flex-col gap-1.5 mt-[12px] mb-[16px] text-gray-600">
            <div
              v-for="benefit in benefits"
              :key="benefit.translationKey"
              class="flex items-center gap-2"
            >
              <div
                class="bg-green-100 rounded-full flex-shrink-0 h-6 w-6 flex items-center justify-center"
                aria-hidden="true"
              >
                <CheckIcon class="w-4 h-4 text-green-600" />
              </div>
              <UITextSmMedium class="text-gray-600 font-normal">{{
                t(benefit.translationKey)
              }}</UITextSmMedium>
            </div>
          </div>
          <!-- Transfer-In Button -->
          <UIButton
            v-if="isFeatureEnabled && isDomainTransferEnabled"
            @click="handleShowTransferInDomain"
            class="mr-auto"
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
            <UIText
              id="dns-transfer-domain-in-text"
              size="lg"
              weight="semibold"
            >
              {{
                domainDetails.transferId
                  ? t('domainTransfer.steps.approve')
                  : t('transferIn')
              }}
            </UIText>
          </UIButton>
        </div>
      </div>
    </UICard>
  </div>
  <UnavailabilityReasonModal
    v-model:show="transferDomainState.showUnavailabilityReasonModal"
    :domain="domainDetails.domain"
    :unavailabilityReason="transferDomainState.unavailabilityReason"
    :domainRegistrationDate="transferDomainState.domainRegistrationDate"
  />
</template>

<style scoped>
:global(.want-to-manage-dns-records-card .hl-card-content) {
  padding: 0px !important;
}
</style>
