<script setup lang="ts">
import { useVueI18n } from '@/plugin/vue-i18n'
import { UICard, UITextMdMedium } from '@gohighlevel/ghl-ui'
import { computed, inject } from 'vue'
import FaqSection from './FaqSection.vue'
import FeatureCard from './FeatureCard.vue'

defineProps<{
  isPurchasePopupModalOpen: boolean
}>()

const store = inject<any>('store')
const user = store?.state?.user?.user

const t = useVueI18n()

const features = [
  {
    title: t('purchaseDomainSection.greatPricingAvailability'),
    icon: 'pricing.svg',
    benefits: [
      t('purchaseDomainSection.unbelievablePrices'),
      t('purchaseDomainSection.supports200TopLevelDomains'),
    ],
  },
  {
    title: t('purchaseDomainSection.yourDomainIsSecure'),
    icon: 'cyber-security.svg',
    benefits: [
      t('purchaseDomainSection.freeSSLCertificateWithAutoRenew'),
      t('purchaseDomainSection.freeDDoSProtection'),
    ],
  },
  {
    title: t('purchaseDomainSection.allDomainsUnderOneRoof'),
    icon: 'network.svg',
    benefits: [
      t('purchaseDomainSection.noNeedForMultipleExternalLogins'),
      t('purchaseDomainSection.noNeedToRememberDifferentPasswords'),
    ],
  },
  {
    title: t('purchaseDomainSection.easyConnectionWithProducts'),
    icon: 'connection.svg',
    benefits: [
      t('purchaseDomainSection.easyDNSConfiguration'),
      t('purchaseDomainSection.noHassleToConnectWithProducts'),
    ],
  },
]

const AgencyUserfaqs = [
  {
    id: 'agencyUserfaq1',
    question: t('purchaseDomainSection.whyPurchaseDomain'),
    answer: t('purchaseDomainSection.whyPurchaseDomainAnswer'),
  },
  {
    id: 'agencyUserfaq2',
    question: t('purchaseDomainSection.competitivePriceAtGHL'),
    answer: t('purchaseDomainSection.competitivePriceAtGHLAnswer'),
  },
  {
    id: 'agencyUserfaq3',
    question: t('purchaseDomainSection.supportedTLD'),
    answer: t('purchaseDomainSection.supportedTLDAnswer'),
  },
  {
    id: 'agencyUserfaq4',
    question: t(
      'purchaseDomainSection.canISellADomainForADifferentPriceOrRebillDomainsToMyClients'
    ),
    answer: t(
      'purchaseDomainSection.canISellADomainForADifferentPriceOrRebillDomainsToMyClientsAnswer'
    ),
  },
  {
    id: 'agencyUserfaq5',
    question: t('purchaseDomainSection.cancelSubscriptionQues'),
    answer: t('purchaseDomainSection.cancelSubscriptionQuesAnswer'),
  },
  {
    id: 'agencyUserfaq6',
    question: t(
      'purchaseDomainSection.canITransferOutThePurchasedDomainToAnotherRegistrar'
    ),
    answer: t(
      'purchaseDomainSection.canITransferOutThePurchasedDomainToAnotherRegistrarAnswer'
    ),
  },
  {
    id: 'agencyUserfaq7',
    question: t(
      'purchaseDomainSection.canITransferThePurchasedDomainToAnotherSubAccount'
    ),
    answer: t(
      'purchaseDomainSection.canITransferThePurchasedDomainToAnotherSubAccountAnswer'
    ),
  },
]

const NonAgencyUserFaqs = [
  {
    id: 'nonAgencyUserfaq1',
    question: t('purchaseDomainSection.whyPurchaseADomainFromUs'),
    answer: t('purchaseDomainSection.whyPurchaseADomainFromUsAnswer'),
  },
  {
    id: 'nonAgencyUserfaq2',
    question: t('purchaseDomainSection.locationUserQues2'),
    answer: t('purchaseDomainSection.locationUserQues2Answer'),
  },
  {
    id: 'nonAgencyUserfaq3',
    question: t('purchaseDomainSection.locationUserQues3'),
    answer: t('purchaseDomainSection.locationUserQues3Answer'),
  },
  {
    id: 'nonAgencyUserfaq4',
    question: t('purchaseDomainSection.locationUserQues4'),
    answer: t('purchaseDomainSection.locationUserQues4Answer'),
  },
  {
    id: 'nonAgencyUserfaq5',
    question: t('purchaseDomainSection.locationUserQues5'),
    answer: t('purchaseDomainSection.locationUserQues5Answer'),
  },
  {
    id: 'nonAgencyUserfaq6',
    question: t('purchaseDomainSection.locationUserQues6'),
    answer: t('purchaseDomainSection.locationUserQues6Answer'),
  },
]
const faqs = computed(() => {
  const isAgency = user && user.type === 'agency'
  return isAgency ? AgencyUserfaqs : NonAgencyUserFaqs
})
</script>

<template>
  <div
    :class="isPurchasePopupModalOpen ? 'pb-[24px]' : 'px-[4px]'"
    data-testid="purchase-domain-banner"
    role="main"
  >
    <div class="flex mb-[20px] justify-center">
      <UITextMdMedium class="text-gray-900" role="heading" aria-level="1">
        {{ t('purchaseDomainSection.whyPurchaseFromUs') }}
      </UITextMdMedium>
    </div>
    <UICard
      class="features-card"
      role="region"
      :aria-label="t('domainPurchaseInfo.featuresAriaLabel')"
    >
      <div class="grid grid-cols-2 py-10 px-6 gap-10 features-grid">
        <FeatureCard
          v-for="feature in features"
          :key="feature.title"
          :title="feature.title"
          :icon="feature.icon"
          :benefits="feature.benefits"
        />
      </div>
    </UICard>
    <FaqSection :faqs="faqs" />
  </div>
</template>

<style scoped>
/* Use :global within scoped styles to target elements outside component boundary */
:global(.features-card .hl-card-content) {
  padding: 0px !important;
  border-radius: 0.75rem !important;
}
</style>
