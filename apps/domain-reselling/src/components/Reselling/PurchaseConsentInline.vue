<script setup lang="ts">
  import { usePurchaseConsent } from '@/composition/usePurchaseConsent'
  import { useVueI18n } from '@/plugin/vue-i18n'
  import { Domain, SourceApp } from '@/types/domain'
  import { AlertCircleIcon, ArrowLeftIcon, XCloseIcon } from '@gohighlevel/ghl-icons/24/outline'
  import { UIButton, UICheckbox, UITable, UITextLgMedium, UITextSmMedium, UITextSmRegular } from '@gohighlevel/ghl-ui'
  import { onMounted, toRef } from 'vue'
  import AdditionalDomainsLoader from './AdditionalDomainsLoader.vue'

  const emit = defineEmits<{
    (e: 'onClose'): void
    (e: 'onShowHome'): void
    (e: 'onAdditionalTlds', data: { tlds: string[]; totalPrice: number }): void
    (e: 'onPurchaseSuccess', domains: string[]): void
    (e: 'onPurchaseError', error: { title: string; description?: string }): void
  }>()

  const props = defineProps<{
    domainDetails: Domain
    showModal: boolean
    hideMainDomain?: boolean
    sourceApp: SourceApp
    isPurchasePopupModalOpen: boolean
  }>()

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

    // Utilities
    getDomainWithoutSuffix,
    getPublicSuffix,
  } = usePurchaseConsent({
    domainDetails: toRef(props, 'domainDetails'),
    hideMainDomain: toRef(props, 'hideMainDomain'),
    onClose: () => emit('onClose'),
    onShowHome: () => emit('onShowHome'),
    onAdditionalTlds: data => emit('onAdditionalTlds', data),
    onPurchaseSuccess: domains => emit('onPurchaseSuccess', domains),
    onPurchaseError: error => emit('onPurchaseError', error),
    sourceApp: props.sourceApp,
  })

  onMounted(() => {
    initialize()
  })
</script>

<template>
  <!-- Parent container -->
  <div v-if="showModal" class="flex flex-col h-[800px]">
    <!-- Header with back button and close button -->
    <div class="flex items-start justify-between pb-4 bg-white">
      <div class="flex items-start gap-3">
        <UIButton
          id="back-to-suggestions"
          data-testid="back-to-suggestions"
          type="default"
          size="small"
          :quaternary="true"
          :circle="true"
          :text="true"
          @click="$emit('onClose')"
          :aria-label="t('back')"
          class="mt-1"
        >
          <ArrowLeftIcon class="w-5 h-5 stroke-gray-700" />
        </UIButton>
        <div>
          <UITextLgMedium class="text-gray-900">
            {{ t('consentModalTitle') }}
          </UITextLgMedium>
          <UITextSmRegular class="text-gray-600 mt-1">
            {{ t('consentModalDescription') }}
            <b>{{ t('pay') }}</b>
          </UITextSmRegular>
        </div>
      </div>
      <UIButton
        id="close-modal"
        data-testid="close-modal"
        type="default"
        size="small"
        :quaternary="true"
        :circle="true"
        :text="true"
        @click="$emit('onShowHome')"
        :aria-label="t('close')"
      >
        <XCloseIcon class="w-5 h-5 stroke-gray-500" />
      </UIButton>
    </div>

    <!-- Content area -->
    <div class="flex-1 overflow-y-auto bg-white">
      <!-- Price Change Banner -->
      <div
        v-if="showPriceChangeBanner"
        class="flex items-center p-[16px] gap-3 mb-4 bg-warning-25 rounded-xl border border-solid border-warning-300"
      >
        <div><AlertCircleIcon class="w-5 h-5 text-warning-600" /></div>
        <div>
          <UITextSmMedium class="text-warning-700 !font-semibold">
            {{ t('priceChangeBannerMessage') }}
          </UITextSmMedium>
        </div>
      </div>

      <div class="mb-4" role="group" :aria-label="t('purchaseConsent.summaryAriaLabel')" data-testid="domain-details">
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
        class="flex flex-col p-[1.25rem] bg-white gap-4 border border-solid border-gray-200 rounded-xl"
      >
        <AdditionalDomainsLoader v-if="isLoadingAdditionalDomains" :isPurchasePopupModalOpen="props.isPurchasePopupModalOpen" />
        <template v-else>
          <div class="flex justify-start items-center">
            <UITextSmMedium>
              {{ t('purchaseDomainSection.purchaseAdditionalTldHeading') }}
            </UITextSmMedium>
          </div>
          <div class="flex justify-between items-center">
            <div class="flex gap-2 items-center flex-wrap">
              <UITextSmMedium class="mr-1">
                {{ getDomainWithoutSuffix(props.domainDetails.name) }}
              </UITextSmMedium>
              <div
                v-for="domain in availableAdditionalDomains"
                :key="domain.name"
                @click="toggleTldSelection(domain)"
                class="px-[0.75rem] py-2 rounded-3xl cursor-pointer"
                :class="[
                  selectedAdditionalDomains.includes(domain.name) ? 'bg-primary-25 border-primary-600' : 'bg-white border-gray-300',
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
              class="flex items-center cursor-pointer whitespace-nowrap ml-2"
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
    </div>

    <!--Footer -->
    <div class="flex justify-between items-center">
      <div class="flex items-center">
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
      <div class="flex gap-2">
        <UIButton id="cancel-purchase-button" type="default" size="medium" @click="$emit('onClose')">
          {{ t('cancel') }}
        </UIButton>
        <UIButton
          id="final-domain-purchase-button"
          type="primary"
          size="medium"
          :loading="loading"
          :disabled="isPayButtonDisabled"
          @click="buyDomain"
        >
          {{ t('pay') }} ${{ totalPurchasePrice.toFixed(2) }}
        </UIButton>
      </div>
    </div>
  </div>
</template>
