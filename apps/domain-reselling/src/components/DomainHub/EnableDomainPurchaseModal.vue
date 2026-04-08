<script setup lang="ts" name="EnableDomainPurchaseModal">
import { useEnableDomainPurchase } from '@/composition/useEnableDomainPurchase'
import { useVueI18n } from '@/plugin/vue-i18n'
import { DomainService } from '@/service/DomainService'
import {
  Building01Icon,
  CurrencyDollarCircleIcon,
  InfoCircleIcon,
  Link02Icon,
  ShieldTickIcon,
} from '@gohighlevel/ghl-icons/24/outline'
import {
  UIButton,
  UICheckbox,
  UIDisplaySmSemibold,
  UIModal,
  UIModalContent,
  UIModalHeader,
  UITextMdMedium,
  UITextSmMedium,
  UITextSmRegular,
} from '@gohighlevel/ghl-ui'
import { computed, inject, onUnmounted, ref } from 'vue'

const emit = defineEmits<{
  (event: 'onShowPurchaseView'): void
  (event: 'update:show', value: boolean): void
}>()

const termsAccepted = ref(false)
const t = useVueI18n()
const store = inject<any>('store')
const companyId = store?.state?.company?.company?.id
const companyPlan = store?.state?.company?.stripe_active_plan
const emitter = inject<any>('emitter')
const {
  showModal,
  handleModalVisibilityChange,
  handleConfigUpdated,
  saveModalPreference,
  billingConfigAtCompanyLevel,
} = useEnableDomainPurchase()

const isLoading = ref(false)

const hideModal = () => {
  saveModalPreference()
  handleModalVisibilityChange(false)
}

// Add event listener for onShowEnableFeatureModal
emitter.on('onShowEnableFeatureModal', (shouldShow: boolean) => {
  handleModalVisibilityChange(shouldShow)
})

// Clean up event listener and hide modal when component is unmounted
onUnmounted(() => {
  emitter.off('onShowEnableFeatureModal')
})

const handleEnable = async () => {
  if (termsAccepted.value) {
    try {
      isLoading.value = true
      await DomainService.updateBillingConfig(companyId, 'domainPurchase', {
        entityType: 'COMPANY',
        enabled: true,
        optIn: true,
        markups: {
          domainPurchase:
            billingConfigAtCompanyLevel.value?.data?.[0]?.config?.markup ?? 0,
        },
      })
      handleConfigUpdated()
      saveModalPreference()
      hideModal()
      emit('onShowPurchaseView')
    } catch (error) {
      console.error('Error enabling domain purchase:', error)
    } finally {
      isLoading.value = false
    }
  }
}

const features = [
  {
    title: t('enableDomainPurchaseModal.featureHeading1'),
    desc: t('enableDomainPurchaseModal.featureDescription1'),
    icon: CurrencyDollarCircleIcon,
    bgColor: '#E0F2FE',
    iconColor: '#0086C9',
  },
  {
    title: t('enableDomainPurchaseModal.featureHeading2'),
    desc: t('enableDomainPurchaseModal.featureDescription2'),
    icon: Link02Icon,
    bgColor: 'bg-indigo-100',
    iconColor: 'text-indigo-700',
  },
  {
    title: t('enableDomainPurchaseModal.featureHeading3'),
    desc: t('enableDomainPurchaseModal.featureDescription3'),
    icon: ShieldTickIcon,
    bgColor: '#EBE9FE',
    iconColor: '#6938EF',
  },
  {
    title: t('enableDomainPurchaseModal.featureHeading4'),
    desc: t('enableDomainPurchaseModal.featureDescription4'),
    icon: Building01Icon,
    bgColor: 'bg-fuchsia-100',
    iconColor: 'text-fuchsia-600',
  },
]

const termsAndConditions = computed(() => {
  if (
    companyPlan === 'agency_monthly_497' ||
    companyPlan === 'agency_annual_497'
  ) {
    return [
      t('enableDomainPurchaseModal.termsAndConditions497Plan1'),
      t('enableDomainPurchaseModal.termsAndConditions497Plan2'),
      t('enableDomainPurchaseModal.termsAndConditions497Plan3'),
    ]
  } else if (
    companyPlan === 'agency_monthly_297' ||
    companyPlan === 'agency_annual_297'
  ) {
    return [
      t('enableDomainPurchaseModal.termsAndConditions297Plan1'),
      t('enableDomainPurchaseModal.termsAndConditions297Plan2'),
      t('enableDomainPurchaseModal.termsAndConditions297Plan3'),
    ]
  } else {
    return [
      t('enableDomainPurchaseModal.termsAndConditions97Plan1'),
      t('enableDomainPurchaseModal.termsAndConditions97Plan2'),
    ]
  }
})
</script>

<template>
  <UIModal
    :maskClosable="false"
    :show="showModal"
    @update:show="handleModalVisibilityChange"
    id="enable-domain-purchase-modal"
    data-testid="enable-domain-purchase-modal"
    :width="600"
    role="dialog"
    aria-labelledby="modal-title"
    aria-describedby="modal-description"
    class-name="max-w-[640px] max-h-[900px] overflow-y-auto"
  >
    <template #header>
      <UIModalHeader
        @close="hideModal"
        id="enable-domain-purchase-modal-header"
        class="flex justify-end"
      />
    </template>
    <UIModalContent class="flex flex-col gap-6 !pt-0">
      <div>
        <div class="flex justify-center items-center flex-col">
          <div class="mb-2">
            <img
              src="../../../assets/svg/rocket-boy-flatline.svg"
              :alt="t('transferOut.accessibility.enableDomainPurchaseIcon')"
              width="218px"
              height="164px"
            />
          </div>
          <div>
            <UIDisplaySmSemibold class="text-gray-900 !text-2xl">
              {{ t('enableDomainPurchaseModal.title') }}
            </UIDisplaySmSemibold>
          </div>
          <div class="text-center px-16">
            <UITextSmRegular class="text-gray-600">
              {{ t('enableDomainPurchaseModal.description') }}
            </UITextSmRegular>
          </div>
        </div>
      </div>
      <div
        class="bg-gray-50 flex rounded-xl py-[12px] px-[16px] border border-solid border-gray-300"
      >
        <div class="flex items-center gap-3">
          <InfoCircleIcon class="w-5 h-5" role="img" aria-hidden="true" />
          <UITextSmMedium class="text-gray-700">
            <b>{{ t('enableDomainPurchaseModal.note') }}</b
            >: {{ t('enableDomainPurchaseModal.noteDescription') }}
          </UITextSmMedium>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2">
        <div v-for="feature in features" class="flex" :key="feature.title">
          <div class="flex items-center gap-4 p-3 rounded-lg bg-gray-50">
            <div
              class="flex items-center justify-center p-[12px] rounded-full"
              :style="{ backgroundColor: feature.bgColor }"
              :class="[feature.bgColor]"
            >
              <component
                :is="feature.icon"
                class="w-6 h-6"
                :style="{ color: feature.iconColor }"
                :class="[feature.iconColor]"
              />
            </div>
            <div>
              <UITextMdMedium class="text-gray-900">{{
                feature.title
              }}</UITextMdMedium>
              <UITextSmRegular class="text-gray-600">{{
                feature.desc
              }}</UITextSmRegular>
            </div>
          </div>
        </div>
      </div>
      <div class="flex flex-col gap-2">
        <UITextSmMedium class="text-gray-700">
          {{ t('termsAndConditionLink') }}
        </UITextSmMedium>

        <ul class="list-disc flex flex-col pl-[16px]">
          <li
            class="text-gray-600"
            v-for="term in termsAndConditions"
            :key="term"
          >
            <UITextSmRegular class="text-gray-600 leading-5">
              {{ term }}
            </UITextSmRegular>
          </li>
        </ul>
      </div>
      <div>
        <UICheckbox
          v-model:checked="termsAccepted"
          class="text-sm"
          id="terms-checkbox"
          :aria-label="t('enableDomainPurchaseModal.acceptTermsAndConditions')"
        >
          <UITextSmMedium class="text-gray-700">
            {{ t('enableDomainPurchaseModal.acceptTermsAndConditions') }}
          </UITextSmMedium>
        </UICheckbox>
      </div>
    </UIModalContent>
    <template #footer>
      <div class="flex justify-end mt-6">
        <UIButton
          class="w-full"
          type="primary"
          :disabled="!termsAccepted || isLoading"
          @click="handleEnable"
          id="enable-domain-purchase-modal-btn"
          :aria-disabled="!termsAccepted || isLoading"
          :aria-label="t('enableDomainPurchaseModal.enable')"
          :loading="isLoading"
        >
          {{ t('enableDomainPurchaseModal.enable') }}
        </UIButton>
      </div>
    </template>
  </UIModal>
</template>
