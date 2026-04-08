<script setup lang="ts">
  import { useEnableDomainPurchase } from '@/composition/useEnableDomainPurchase'
  import { useVueI18n } from '@/plugin/vue-i18n'
  import { DomainService } from '@/service/DomainService'
  import { Domain, DomainSuggestionResponse, SourceApp } from '@/types/domain'
  import { ArrowLeftIcon, LogIn01Icon, SearchMdIcon, XCloseIcon } from '@gohighlevel/ghl-icons/24/outline'
  import { UIAlert, UIButton, UIForm, UIFormItem, UIInput, UITextLgMedium } from '@gohighlevel/ghl-ui'
  import { getDomain } from 'tldts'
  import { computed, reactive, ref } from 'vue'
  import { useRoute } from 'vue-router'
  import Suggestions from './DomainSuggestion.vue'
  import PurchaseConsent from './PurchaseConsent.vue'
  import PurchaseConsentInline from './PurchaseConsentInline.vue'

  interface Props {
    isPurchasePopupModalOpen?: boolean
    sourceApp: SourceApp
  }

  const props = withDefaults(defineProps<Props>(), {
    isPurchasePopupModalOpen: false,
  })

  defineEmits<{
    (event: 'onShowHome'): void
    (event: 'onShowTransferInDomain'): void
    (event: 'onPurchaseSuccess', domains: string[]): void
    (event: 'onPurchaseError', error: { title: string; description?: string }): void
  }>()

  const form = reactive({
    name: '',
  })
  const t = useVueI18n()
  const formRef = ref()
  const suggestionResult = ref<DomainSuggestionResponse['result']>()
  const isLoading = ref(false)
  const domainPurchasingInfo = reactive<{
    domainDetails: Domain
    showConsent: boolean
  }>({
    domainDetails: undefined,
    showConsent: false,
  })
  const { isDomainTransferEnabled } = useEnableDomainPurchase()
  const route = useRoute()
  const locationId = route?.params?.location_id as string

  const rules = {
    name: {
      required: true,
      trigger: 'blur',
      async asyncValidator(_, value) {
        if (!value?.trim()) {
          return Promise.reject(new Error(t('suggestionInputRequiredValidation')))
        }
        if (value.length < 3) {
          return Promise.reject(new Error(t('suggestionInputMinCharacterValidation')))
        }
        return Promise.resolve()
      },
    },
  }

  const suggestDomain = async () => {
    try {
      await formRef.value?.getForm()?.validate()
    } catch (e) {
      console.error(e)
      return
    }
    isLoading.value = true
    const domain = getDomain(form.name)
    try {
      const { data: response } = await DomainService.fetchSuggestion({
        query: domain ?? form.name,
        locationId: locationId,
        limit: 25,
      })
      if (response?.data?.success) {
        const domains =
          response?.data?.result?.domains?.filter(domain => {
            return domain?.availability === 'available'
          }) ?? []
        suggestionResult.value = {
          check_result: response?.data?.result?.check_result,
          domains,
        }
      }
    } catch (e) {
      console.error(e)
    } finally {
      isLoading.value = false
    }
  }

  const showInlineConsentForPopup = computed(() => {
    return props.isPurchasePopupModalOpen && domainPurchasingInfo.showConsent
  })

  const onShowConsentModal = (domain: Domain) => {
    domainPurchasingInfo.domainDetails = domain
    domainPurchasingInfo.showConsent = true
  }

  const onCloseConsentModal = () => {
    domainPurchasingInfo.showConsent = false
    domainPurchasingInfo.domainDetails = undefined
  }
</script>

<template>
  <div
    :class="{
      '-mt-[32px]': !props.isPurchasePopupModalOpen,
    }"
  >
    <div
      class="sticky z-10"
      :class="[
        props.isPurchasePopupModalOpen ? 'top-0 bg-white pt-[24px]' : 'pt-[32px] bg-gray-50 top-[9px]',
        !showInlineConsentForPopup ? 'pb-6' : '',
      ]"
    >
      <div v-if="!showInlineConsentForPopup" class="flex items-center justify-between">
        <div class="flex items-center justify-between gap-2">
          <UIButton
            v-if="!props.isPurchasePopupModalOpen"
            id="home"
            data-testid="back-to-home"
            type="default"
            size="medium"
            :disabled="false"
            :loading="false"
            :ghost="false"
            :quaternary="true"
            :circle="true"
            :text="true"
            @click="$emit('onShowHome')"
            :aria-label="t('domainPurchase.backToHomeAriaLabel')"
          >
            <ArrowLeftIcon class="w-5 h-5 stroke-gray-700" />
          </UIButton>
          <UITextLgMedium
            class="text-gray-900"
            :class="!props.isPurchasePopupModalOpen && 'text-2xl'"
            data-testid="suggestion-title"
            role="heading"
            aria-level="1"
          >
            {{ t('suggestionTitle') }}
          </UITextLgMedium>
        </div>
        <UIButton
          v-if="isDomainTransferEnabled && !props.isPurchasePopupModalOpen"
          id="transfer-in-domain"
          data-testid="transfer-in-domain"
          type="default"
          size="medium"
          @click="$emit('onShowTransferInDomain')"
        >
          <LogIn01Icon class="w-4 h-4 stroke-gray-700 mr-1" />
          {{ t('transferInDomain') }}
        </UIButton>
        <UIButton
          v-if="props.isPurchasePopupModalOpen"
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
      <UIForm
        v-if="!showInlineConsentForPopup"
        ref="formRef"
        id="suggestion-bar"
        data-testid="suggestion-form"
        :model="form"
        :rules="rules"
        role="search"
      >
        <div class="flex items-center h-11 mt-6 justify-between gap-2">
          <UIFormItem path="name" class="flex-1">
            <UIInput
              class="h-11 search-domain-input-ring"
              id="domain-search"
              data-testid="domain-search-input"
              :placeholder="t('suggestionInputPlaceholder')"
              v-model.trim="form.name"
              @keydown.enter="suggestDomain"
              :aria-label="t('domainPurchase.searchInputAriaLabel')"
            >
              <template #prefix>
                <SearchMdIcon class="w-5 h-5 opacity-50" role="img" aria-hidden="true" />
              </template>
            </UIInput>
          </UIFormItem>
          <UIButton
            id="search-button"
            size="large"
            data-testid="search-domain-button"
            class="text-center w-[108px] h-11"
            type="primary"
            :loading="isLoading"
            @click="suggestDomain"
            :aria-label="t('domainPurchase.searchButtonAriaLabel')"
          >
            {{ t('search') }}
          </UIButton>
        </div>
      </UIForm>
    </div>

    <div v-if="!showInlineConsentForPopup" :class="props.isPurchasePopupModalOpen ? 'mb-2' : 'px-[4px] mt-[10px] mb-2'">
      <UIAlert id="ai-domain-alert" data-testid="ai-domain-alert" type="info" :closable="true">
        <template #title>
          <span class="text-primary-700 font-semibold">{{ t('aiDomainSupportedAlert') }}</span>
        </template>
      </UIAlert>
    </div>

    <Suggestions
      v-if="!showInlineConsentForPopup"
      :suggestionResult="suggestionResult"
      @buyDomain="onShowConsentModal"
      :isPurchasePopupModalOpen="props.isPurchasePopupModalOpen"
    />

    <!-- Inline consent for popup mode -->
    <PurchaseConsentInline
      v-if="showInlineConsentForPopup"
      :domainDetails="domainPurchasingInfo.domainDetails"
      :showModal="domainPurchasingInfo.showConsent"
      @onClose="onCloseConsentModal"
      @onShowHome="$emit('onShowHome')"
      @onPurchaseSuccess="domains => $emit('onPurchaseSuccess', domains)"
      @onPurchaseError="error => $emit('onPurchaseError', error)"
      :sourceApp="props.sourceApp"
      :isPurchasePopupModalOpen="props.isPurchasePopupModalOpen"
    />

    <!-- Modal consent for normal mode -->
    <PurchaseConsent
      v-if="!showInlineConsentForPopup"
      @suggestDomain="suggestDomain"
      :domainDetails="domainPurchasingInfo.domainDetails"
      :showModal="domainPurchasingInfo.showConsent"
      @onClose="onCloseConsentModal"
      @onShowHome="$emit('onShowHome')"
    />
  </div>
</template>

<style>
  .search-domain-input-ring .n-input-wrapper .n-input__input input:focus {
    box-shadow: 0 0 0 1px transparent;
  }
</style>
