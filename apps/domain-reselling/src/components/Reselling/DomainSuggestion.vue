<script setup lang="ts">
import { CHECK_AVAILABLE_TLDS } from '@/helper/const'
import { useVueI18n } from '@/plugin/vue-i18n'
import { Domain, DomainSuggestionResponse } from '@/types/domain'
import {
  ArrowCircleDownIcon,
  CheckIcon,
  CurrencyDollarCircleIcon,
  Dataflow01Icon,
  Settings03Icon,
  ShieldTickIcon,
  XIcon,
} from '@gohighlevel/ghl-icons/24/outline'
import {
  UIButton,
  UICard,
  UITextMdMedium,
  UITextMdNormal,
  UITextSmMedium,
  UITextXsRegular,
} from '@gohighlevel/ghl-ui'
import { getPublicSuffix } from 'tldts'
import { computed, ref, watch } from 'vue'
import DomainPurchaseInfo from './DomainPurchaseInfo.vue'

const emit = defineEmits<{
  (event: 'buyDomain', payload: Domain): void
}>()

const props = defineProps<{
  suggestionResult?: DomainSuggestionResponse['result']
  isPurchasePopupModalOpen?: boolean
}>()

const t = useVueI18n()

const showAllDomainResults = ref(false)
const initialDisplayCount = 10

const getTLDSortOrder = (tld: string): number => {
  const index = CHECK_AVAILABLE_TLDS.indexOf(tld)
  return index === -1 ? CHECK_AVAILABLE_TLDS.length : index
}

const displayedDomains = computed(() => {
  const domains = props.suggestionResult?.domains ?? []

  // Sort domains by CHECK_AVAILABLE_TLDS order
  const sortedDomains = [...domains].sort((a, b) => {
    const tldA = getPublicSuffix(a.name)
    const tldB = getPublicSuffix(b.name)
    const orderA = getTLDSortOrder(tldA || '')
    const orderB = getTLDSortOrder(tldB || '')

    // Primary sort by TLD order
    if (orderA !== orderB) {
      return orderA - orderB
    }

    // Secondary sort by domain name alphabetically
    return a.name.localeCompare(b.name)
  })

  return showAllDomainResults.value
    ? sortedDomains
    : sortedDomains.slice(0, initialDisplayCount)
})

const hasMoreDomains = computed(() => {
  const domains = props.suggestionResult?.domains ?? []
  return domains.length > initialDisplayCount
})

const benefits = [
  t('purchaseBenefit1'),
  t('purchaseBenefit2'),
  t('purchaseBenefit3'),
  t('purchaseBenefit4'),
]

const onBuyDomain = (item: Domain) => {
  emit('buyDomain', item)
}

const showMoreResults = () => {
  showAllDomainResults.value = true
}

watch(
  () => props.suggestionResult?.domains,
  () => {
    showAllDomainResults.value = false
  }
)
</script>

<template>
  <div
    :class="isPurchasePopupModalOpen ? 'pb-[24px] px-[4px]' : 'px-[4px]'"
    v-if="suggestionResult"
    data-testid="domain-suggestions"
  >
    <template v-if="suggestionResult.domains?.length">
      <!-- Check Result -->
      <div
        class="bg-white rounded-lg p-6 border border-gray-200 border-solid"
        v-if="suggestionResult?.check_result?.name"
      >
        <div class="flex items-center gap-4">
          <div
            v-if="suggestionResult?.check_result?.can_register"
            class="flex items-center justify-center w-10 h-10 p-1 rounded-full bg-success-100"
          >
            <CheckIcon class="w-5 h-5 stroke-success-500" />
          </div>
          <div
            v-else
            class="w-10 h-10 flex items-center justify-center bg-gray-100 rounded-full"
          >
            <XIcon class="w-5 h-5" />
          </div>

          <div class="flex flex-col flex-1 gap-1">
            <UITextMdNormal class="flex items-center gap-3">{{
              suggestionResult?.check_result?.can_register
                ? t('domainAvailable')
                : t('domainNotAvailable')
            }}</UITextMdNormal>
            <UITextMdMedium class="font-semibold">{{
              suggestionResult?.check_result?.name
            }}</UITextMdMedium>
          </div>
          <template v-if="suggestionResult?.check_result?.can_register">
            <div class="flex flex-col gap-1 text-center">
              <!-- eslint-disable-next-line @intlify/vue-i18n/no-raw-text -->
              <UITextMdMedium class="font-semibold">${{ suggestionResult.check_result.fees?.registration_fee }}/yr</UITextMdMedium>
              <UITextXsRegular class="text-gray-500"
                >{{ t('renewsAt') }} ${{
                  suggestionResult.check_result?.fees?.renewal_fee
                }}</UITextXsRegular
              >
            </div>
            <UIButton
              id="buy"
              class="px-4"
              data-testid="buy-domain-button"
              @click="onBuyDomain(suggestionResult.domains[0])"
              type="tertiary"
              >{{ t('buy') }}</UIButton
            >
          </template>
        </div>
      </div>
      <!-- Choose from other similar domains -->
      <UITextMdNormal
        v-if="suggestionResult?.check_result?.can_register === false"
        class="text-gray-700 mt-6 font-semibold"
        >{{
          t('purchaseDomainSection.chooseFromOtherSimilarDomains')
        }}</UITextMdNormal
      >
      <!-- Benefits -->
      <div class="flex justify-between gap-4 my-6">
        <div
          v-for="(benefit, index) in benefits"
          :key="index"
          class="flex-1 bg-white py-2 px-3 rounded-xl border border-gray-200 border-solid"
        >
          <div class="flex items-center gap-3">
            <div
              class="flex items-center justify-center bg-primary-50 rounded-full w-8 h-8 text-primary-500"
            >
              <CurrencyDollarCircleIcon v-if="index === 0" class="w-4 h-4" />
              <ShieldTickIcon v-else-if="index === 1" class="w-4 h-4" />
              <Settings03Icon v-else-if="index === 2" class="w-4 h-4" />
              <Dataflow01Icon v-else class="w-4 h-4" />
            </div>
            <div>
              <UITextSmMedium class="text-gray-700 whitespace-nowrap">{{
                benefit
              }}</UITextSmMedium>
            </div>
          </div>
        </div>
      </div>

      <!-- Domain Results -->
      <div class="bg-white border-t rounded-md">
        <div
          class="flex justify-between py-2 first:rounded-t-lg last:rounded-b-lg border !border-t-0 border-gray-200 border-solid"
          v-for="item in displayedDomains"
          :key="item.name"
        >
          <div class="flex items-center justify-between w-full gap-4 px-4 py-3">
            <UITextMdMedium class="font-semibold flex flex-1 gap-2"
              >{{ item.name }}
            </UITextMdMedium>
            <div class="flex flex-col gap-1 text-center">
              <!-- eslint-disable-next-line @intlify/vue-i18n/no-raw-text -->
              <UITextMdMedium class="font-semibold">${{ item.pricing?.registration_fee }}/yr</UITextMdMedium>
              <UITextXsRegular class="text-gray-500"
                >{{ t('renewsAt') }} ${{
                  item.pricing?.renewal_fee
                }}</UITextXsRegular
              >
            </div>
            <UIButton
              class="px-4"
              @click="onBuyDomain(item)"
              id="buy"
              data-testid="buy-suggestion-button"
              type="tertiary"
              >{{ t('buy') }}</UIButton
            >
          </div>
        </div>
      </div>

      <!-- Show More Button -->
      <div
        v-if="hasMoreDomains && !showAllDomainResults"
        class="flex justify-center mt-[16px] w-max mx-auto cursor-pointer items-center gap-1"
        @click="showMoreResults"
        data-testid="show-more-domain-results"
        id="show-more-domain-results"
      >
        <UITextSmMedium class="text-primary-700 font-semibold">
          {{ t('showMoreResults') }}
        </UITextSmMedium>
        <div class="flex items-center justify-center w-5 h-5">
          <ArrowCircleDownIcon class="w-5 h-5 stroke-primary-700" />
        </div>
      </div>
    </template>
    <template v-else>
      <UICard data-testid="no-domains-found" role="alert" aria-live="polite">
        <UITextMdMedium data-testid="no-domains-message">{{
          t('notFoundDomain')
        }}</UITextMdMedium>
      </UICard>
    </template>
  </div>
  <DomainPurchaseInfo
    v-else
    :isPurchasePopupModalOpen="isPurchasePopupModalOpen"
  />
</template>

<style scoped></style>
