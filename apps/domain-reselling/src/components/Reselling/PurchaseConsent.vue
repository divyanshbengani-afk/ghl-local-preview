<script setup lang="ts">
  import { useEvent } from '@/composition/useEvent'
  import { usePurchaseConsent } from '@/composition/usePurchaseConsent'
  import { useVueI18n } from '@/plugin/vue-i18n'

  import { Domain } from '@/types/domain'

  import { AlertCircleIcon } from '@gohighlevel/ghl-icons/24/outline'
  import {
    UIButton,
    UICheckbox,
    UIModal,
    UIModalFooter,
    UIModalHeader,
    UITable,
    UITextSmMedium,
    UITextSmRegular,
  } from '@gohighlevel/ghl-ui'
  import { onMounted, toRef, watch } from 'vue'

  import AdditionalDomainsLoader from './AdditionalDomainsLoader.vue'
  const emit = defineEmits<{
    (e: 'onClose'): void
    (e: 'onShowHome'): void
    (e: 'suggestDomain'): void
    (e: 'onAdditionalTlds', data: { tlds: string[]; totalPrice: number }): void
  }>()

  const props = defineProps<{
    domainDetails: Domain
    showModal: boolean
    hideMainDomain?: boolean
  }>()

  const { sendNotification } = useEvent()
  const t = useVueI18n()

  const {
    // State
    loading,
    isTermsAndConditionChecked,
    purchasedDomain,
    availableAdditionalDomains,
    selectedAdditionalDomains,
    isLoadingAdditionalDomains,
    showPriceChangeBanner,
    isLoadingAdditionalTldPrices,

    // Computed
    aditionalTldSumPrice,
    totalPurchasePrice,
    termsAndConditionLabel,
    isPayButtonDisabled,
    columnsHeading,

    // Methods
    toggleTldSelection,
    addAdditionalTld,
    buyDomain,
    initialize,
    reset,
    fetchAdditionalTldsOnly,

    // Utilities
    getDomainWithoutSuffix,
    getPublicSuffix,
  } = usePurchaseConsent({
    domainDetails: toRef(props, 'domainDetails'),
    hideMainDomain: toRef(props, 'hideMainDomain'),
    onClose: () => emit('onClose'),
    onShowHome: () => emit('onShowHome'),
    onAdditionalTlds: data => emit('onAdditionalTlds', data),
    sourceApp: 'native',
    sendNotification,
  })

  // Fetch additional TLDs on mount (for callout banner in DomainHubDomainDetailHeader)
  onMounted(() => {
    if (props.hideMainDomain) {
      fetchAdditionalTldsOnly()
    }
  })

  watch(
    () => props.showModal,
    newValue => {
      if (newValue) {
        initialize()
      } else {
        reset()
      }
    },
    { immediate: true }
  )
</script>

<template>
  <UIModal
    :show="showModal"
    id="consent-modal"
    data-testid="consent-modal"
    role="dialog"
    aria-labelledby="consent-header-title"
    aria-describedby="consent-description"
    :width="672"
  >
    <template #header>
      <UIModalHeader
        id="consent-header"
        data-testid="consent-header"
        :title="t('consentModalTitle')"
        @close="$emit('onClose')"
        :description="t('consentModalDescription')"
      >
        <template #customDescription>
          <UITextSmRegular id="consent-description" data-testid="consent-description">
            {{ t('consentModalDescription') }}
            <b>{{ t('pay') }}</b>
          </UITextSmRegular>
        </template>
      </UIModalHeader>
    </template>

    <!-- Price Change Banner -->
    <div
      v-if="showPriceChangeBanner"
      class="flex items-center p-[16px] gap-3 mt-[16px] bg-warning-25 rounded-xl border border-solid border-warning-300"
    >
      <div><AlertCircleIcon class="w-5 h-5 text-warning-600" /></div>
      <div>
        <UITextSmMedium class="text-warning-700 !font-semibold">
          {{ t('priceChangeBannerMessage') }}
        </UITextSmMedium>
      </div>
    </div>

    <div class="my-3" role="group" :aria-label="t('purchaseConsent.summaryAriaLabel')" data-testid="domain-details">
      <UITable
        v-if="purchasedDomain.length > 0"
        id="domain-purchase-table"
        data-testid="domain-purchase-table"
        :data="purchasedDomain"
        :columns="columnsHeading"
        :enableTextSearch="false"
        :enableFilter="false"
        :hideFooter="true"
      ></UITable>
    </div>

    <div
      v-if="availableAdditionalDomains.length > 0 || isLoadingAdditionalDomains"
      class="flex flex-col p-[1.25rem] gap-4 bg-gray-50 rounded-xl"
    >
      <AdditionalDomainsLoader v-if="isLoadingAdditionalDomains" />
      <template v-else>
        <div class="flex justify-start items-center">
          <UITextSmMedium>
            {{ t('purchaseDomainSection.purchaseAdditionalTldHeading') }}
          </UITextSmMedium>
        </div>
        <div class="flex justify-between items-center">
          <div class="flex gap-2 items-center">
            <div class="max-w-[250px]">
              <UITextSmMedium>
                {{ getDomainWithoutSuffix(props.domainDetails.name) }}
              </UITextSmMedium>
            </div>
            <div
              v-for="domain in availableAdditionalDomains"
              :key="domain.name"
              @click="toggleTldSelection(domain)"
              class="px-[0.75rem] py-2 rounded-3xl cursor-pointer"
              :class="[
                selectedAdditionalDomains.includes(domain.name) ? 'bg-primary-25 border-primary-600' : 'bg-gray-50 border-gray-300',
                'border-[1.5px] border-solid',
              ]"
            >
              <UITextSmMedium>
                {{ '.' + getPublicSuffix(domain.name) }}
              </UITextSmMedium>
            </div>
          </div>
          <UIButton
            id="add-additional-tld-button"
            type="default"
            size="medium"
            :text="true"
            v-if="aditionalTldSumPrice > 0 || selectedAdditionalDomains.length > 0"
            class="flex items-center cursor-pointer"
            :loading="isLoadingAdditionalTldPrices"
            :disabled="isLoadingAdditionalTldPrices"
            @click="addAdditionalTld"
          >
            <UITextSmMedium class="text-primary-700">
              {{
                t('purchaseDomainSection.addFor', {
                  price: aditionalTldSumPrice,
                })
              }}
            </UITextSmMedium>
          </UIButton>
        </div>
      </template>
    </div>

    <template #footer>
      <UIModalFooter
        :positiveText="t('pay') + ' $' + totalPurchasePrice.toFixed(2)"
        :negativeText="t('cancel')"
        :loading="loading"
        :disabled="isPayButtonDisabled"
        @positive-click="buyDomain"
        @negative-click="$emit('onClose')"
        id="final-domain-purchase-button"
        data-testid="modal-footer"
      >
        <template #actionLeft>
          <div class="flex items-center h-full">
            <UICheckbox
              id="terms-and-condition-checkbox"
              data-testid="terms-and-condition-checkbox"
              v-model:checked="isTermsAndConditionChecked"
              :aria-label="t('purchaseConsent.acceptTermsAriaLabel')"
            />
            <UITextSmMedium class="pl-2" data-testid="terms-and-condition-label">
              <span v-html="termsAndConditionLabel"></span>
            </UITextSmMedium>
          </div>
        </template>
      </UIModalFooter>
    </template>
  </UIModal>
</template>
