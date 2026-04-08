<script setup lang="ts">
import {
  UIButton,
  UIDisplaySmSemibold,
  UIStep,
  UISteps,
  UITextMdNormal,
  UITextSmMedium,
} from '@gohighlevel/ghl-ui'
import { computed, inject, onMounted, reactive, ref } from 'vue'

import { useDomainTransfer } from '@/composition/useDomainTransfer'
import { useVueI18n } from '@/plugin/vue-i18n'
import { DOMAIN_TRANSFER_UNAVAILABILITY_REASONS } from '@/types/domain'
import {
  ArrowLeftIcon,
  ShoppingCart03Icon,
} from '@gohighlevel/ghl-icons/24/outline'
import ProgressLostAlertModal from './modals/ProgressLostAlertModal.vue'
import ApproveStep from './steps/ApproveStep.vue'
import DomainStep from './steps/DomainStep.vue'
import EligibilityCheckStep from './steps/EligibilityCheckStep.vue'
import FinalizeTransferStep from './steps/FinalizeTransferStep.vue'
import ReviewDnsRecordsStep from './steps/ReviewDnsRecordsStep.vue'
import { useRoute } from 'vue-router'
const emit = defineEmits<{
  (e: 'onShowHome'): void
  (e: 'onShowPurchaseView'): void
}>()

const props = defineProps<{
  domain?: string
  transferId?: string
}>()

const route = useRoute()
const t = useVueI18n()
const locationId = route?.params?.location_id as string
const currentStep = ref<number>(1)
const domainName = ref<string>('')
const domainTransferId = ref<string>('')
const nameServers = ref<string[]>([])
const showProgressLostAlert = ref<boolean>(false)
const { resetQueryParams } = useDomainTransfer()
const domainEligibility = reactive<{
  transferrable: boolean
  unAvailabilityReason?: DOMAIN_TRANSFER_UNAVAILABILITY_REASONS
  domainRegistrationDate?: string
}>({
  transferrable: true,
  unAvailabilityReason: undefined,
  domainRegistrationDate: undefined,
})
const currentStepComponent = computed(() => {
  const components = [
    DomainStep,
    EligibilityCheckStep,
    ReviewDnsRecordsStep,
    FinalizeTransferStep,
    ApproveStep,
  ]

  return components[currentStep.value - 1]
})

const nextStep = () => {
  if (currentStep.value < 5) {
    currentStep.value++
  }
}

const prevStep = () => {
  if (currentStep.value > 1) {
    currentStep.value--
  }
}

const setStep = (step: number) => {
  if (step >= 1 && step <= 5) {
    currentStep.value = step
  }
}

const setDomain = (value: string) => {
  domainName.value = value
}

const setTransferId = (value: string) => {
  domainTransferId.value = value
}

const setNameServers = (value: string[]) => {
  nameServers.value = value
}

const setEligible = (payload: {
  transferrable: boolean
  unAvailabilityReason?: DOMAIN_TRANSFER_UNAVAILABILITY_REASONS
  domainRegistrationDate?: string
}) => {
  domainEligibility.transferrable = payload.transferrable
  domainEligibility.unAvailabilityReason = payload.unAvailabilityReason
  domainEligibility.domainRegistrationDate = payload.domainRegistrationDate
}

const handleProgressLostAlertConfirm = async () => {
  resetQueryParams()
  emit('onShowHome')
}

const homeView = () => {
  if (currentStep.value > 1 && currentStep.value < 5) {
    showProgressLostAlert.value = true
    return
  }

  resetQueryParams()
  emit('onShowHome')
}

const onShowPurchaseView = () => {
  resetQueryParams()
  emit('onShowPurchaseView')
}

onMounted(() => {
  if (props.domain) {
    domainName.value = props.domain
    if (props.transferId) {
      domainTransferId.value = props.transferId
      setStep(5)
    } else {
      setStep(2)
    }
  }
})
</script>

<template>
  <div role="region" :aria-label="t('domainTransfer.flow.regionAriaLabel')">
    <div class="flex justify-between items-center">
      <!-- Back to domain -->
      <UIButton
        id="domain-transfer-back-button"
        data-testid="back-to-domain"
        type="default"
        size="medium"
        :disabled="false"
        :loading="false"
        :ghost="false"
        :quaternary="true"
        :circle="true"
        :text="true"
        @click="homeView"
        :aria-label="t('domainTransfer.flow.backButtonAriaLabel')"
      >
        <ArrowLeftIcon class="w-5 h-5 mr-1" aria-hidden="true" />
        <UITextSmMedium>{{ t('backToDomains') }}</UITextSmMedium>
      </UIButton>
      <!-- purchase a domain -->
      <UIButton
        v-if="currentStep === 1"
        id="domain-transfer-purchase-button"
        data-testid="domain-transfer-purchase-button"
        type="default"
        size="medium"
        @click="onShowPurchaseView"
        :aria-label="t('domainTransfer.flow.purchaseButtonAriaLabel')"
      >
        <ShoppingCart03Icon class="w-5 h-5 mr-1" aria-hidden="true" />
        <UITextSmMedium>{{ t('suggestionTitle') }}</UITextSmMedium>
      </UIButton>
    </div>

    <div class="py-2" data-testid="domain-transfer-container">
      <div class="page-header mb-6">
        <div class="text-and-supporting-text">
          <UIDisplaySmSemibold
            tag="h1"
            id="domain-transfer-title"
            class="text-gray-900"
            data-testid="domain-transfer-title"
          >
            {{ t('domainTransfer.flow.title') }}
          </UIDisplaySmSemibold>
          <UITextMdNormal
            class="text-gray-600"
            data-testid="domain-transfer-description"
          >
            {{ t('domainTransfer.flow.description') }}
          </UITextMdNormal>
        </div>
      </div>

      <UISteps
        :current="currentStep"
        class="mb-6"
        data-testid="domain-transfer-steps"
        :aria-label="t('domainTransfer.flow.stepsAriaLabel')"
      >
        <UIStep
          :title="t('domain')"
          data-testid="domain-step-indicator"
          :aria-label="
            t('domainTransfer.flow.stepAriaLabel', {
              step: 1,
              label: t('domain'),
            })
          "
        />
        <UIStep
          :title="t('domainTransfer.flow.steps.eligibilityCheck')"
          data-testid="eligibility-step-indicator"
          :aria-label="
            t('domainTransfer.flow.stepAriaLabel', {
              step: 2,
              label: t('domainTransfer.flow.steps.eligibilityCheck'),
            })
          "
        />
        <UIStep
          :title="t('domainTransfer.flow.steps.reviewDnsRecords')"
          data-testid="dns-records-step-indicator"
          :aria-label="
            t('domainTransfer.flow.stepAriaLabel', {
              step: 3,
              label: t('domainTransfer.flow.steps.reviewDnsRecords'),
            })
          "
        />
        <UIStep
          :title="t('domainTransfer.flow.steps.finalizeTransfer')"
          data-testid="finalize-step-indicator"
          :aria-label="
            t('domainTransfer.flow.stepAriaLabel', {
              step: 4,
              label: t('domainTransfer.flow.steps.finalizeTransfer'),
            })
          "
        />
        <UIStep
          :title="t('domainTransfer.flow.steps.approve')"
          data-testid="approve-step-indicator"
          :aria-label="
            t('domainTransfer.flow.stepAriaLabel', {
              step: 5,
              label: t('domainTransfer.flow.steps.approve'),
            })
          "
        />
      </UISteps>

      <component
        :is="currentStepComponent"
        v-if="currentStepComponent"
        :domain="domainName"
        :location-id="locationId"
        :transfer-id="domainTransferId"
        :domain-eligibility="domainEligibility"
        :name-servers="nameServers"
        @next-step="nextStep"
        @prev-step="prevStep"
        @set-domain="setDomain"
        @set-eligible="setEligible"
        @set-transfer-id="setTransferId"
        @set-name-servers="setNameServers"
        @set-step="setStep"
        @dashboard-view="homeView"
        data-testid="current-step-component"
      />
    </div>
    <ProgressLostAlertModal
      v-model:show="showProgressLostAlert"
      :transfer-id="domainTransferId"
      @confirm="handleProgressLostAlertConfirm"
    />
  </div>
</template>

<style scoped></style>
