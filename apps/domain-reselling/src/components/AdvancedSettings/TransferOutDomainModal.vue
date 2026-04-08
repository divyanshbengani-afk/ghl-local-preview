<script setup lang="ts">

import { REGISTRAR_OPTIONS } from '@/helper/const'
import { DomainService } from '@/service/DomainService'
import { TransferOutModalState } from '@/types/domain'
import { DomainHub } from '@/types/domain-hub'
import {
  CurrencyDollarCircleIcon,
  Dataflow01Icon,
  HelpCircleIcon,
  Key01Icon,
  Lock01Icon,
  LockUnlocked01Icon,
  ShieldTickIcon,
  XCloseIcon,
} from '@gohighlevel/ghl-icons/24/outline'
import {
  UIAlert,
  UIButton,
  UIForm,
  UIFormItem,
  UIInput,
  UIModal,
  UIModalContent,
  UIModalFooter,
  UIModalHeader,
  UIRadio,
  UIRadioGroup,
  UISelect,
  UISwitch,
  UIText,
  UITextMdMedium,
  UITextSmMedium,
  UITextSmNormal
} from '@gohighlevel/ghl-ui'
import { computed, inject, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { useVueI18n } from '@/plugin/vue-i18n'
import { useRoute } from 'vue-router'

const t = useVueI18n()

const benefits = [
  {
    icon: Dataflow01Icon,
    titleKey: 'transferOut.benefits.fullEcosystemIntegration',
    descriptionKey: 'transferOut.benefits.fullEcosystemIntegrationDescription',
    iconColor: 'text-rose-600',
    bgColor: 'bg-rose-100',
  },
  {
    icon: ShieldTickIcon,
    titleKey: 'transferOut.benefits.enhancedSecurity',
    descriptionKey: 'transferOut.benefits.enhancedSecurityDescription',
    iconColor: 'text-fuchsia-600',
    bgColor: 'bg-fuchsia-100',
  },
  {
    icon: CurrencyDollarCircleIcon,
    titleKey: 'transferOut.benefits.extraSavings',
    descriptionKey: 'transferOut.benefits.extraSavingsDescription',
    iconColor: 'text-indigo-600',
    bgColor: 'bg-indigo-100',
  }
];

const props = defineProps<{
  show: boolean
  domainDetails: DomainHub
  initialEligibilityResult?: boolean | null
}>()

const emit = defineEmits<{
  (e: 'update:show', value: boolean): void
  (e: 'show-support-drawer'): void
}>()
const formModel = reactive({
  registrar: null,
  reasonSelection: null, // Radio button selection
  reason: '', // Comments field
})
const store = inject<any>('store')
const route = useRoute()
const locationId = route?.params?.location_id
const user = store?.state?.user?.user
const formRef = ref()
const isCheckingEligibility = ref(false)
const modalState = ref<TransferOutModalState>(TransferOutModalState.REGISTRAR_SELECTION)
const isLocked = ref(true)
const displayLocked = ref(true)

const isErrorWhileUpdateLockStatus = ref(false)
const isLoadingLockStatus = ref(false)
const isFetchingAuthCode = ref(false)
const authCodeRequestState = ref<'idle' | 'success' | 'error'>('idle')
const isReasonSubmitted = ref<boolean>(false)
const nextAvailableRequestAt = ref<Date | null>(null)
const currentTime = ref<Date>(new Date())
let timerInterval: NodeJS.Timeout | null = null


const agencyTypeUser = computed(() => {
  return user && user.type === 'agency'
})

/**
 * Computed property that calculates remaining time until next auth code request is allowed
 * Returns formatted string like "00:03:12 hours" that counts down in real-time
 */
const nextAuthCodeAvailableIn = computed(() => {
  if (!nextAvailableRequestAt.value) {
    return null
  }
  
  const nextAvailableTime = new Date(nextAvailableRequestAt.value)
  const timeDiff = nextAvailableTime.getTime() - currentTime.value.getTime()
  
  if (timeDiff <= 0) {
    return null
  }
  
  const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60))
  const seconds = Math.floor((timeDiff % (1000 * 60)) / 1000)
  
  return `${minutes.toString().padStart(1, '0')}:${seconds.toString().padStart(2, '0')}`
})

/**
 * Set up timer to update current time every second for real-time countdown
 */
onMounted(() => {
  timerInterval = setInterval(() => {
    currentTime.value = new Date()
  }, 1000)
})

/**
 * Clean up timer when component is unmounted
 */
onUnmounted(() => {
  if (timerInterval) {
    clearInterval(timerInterval)
    timerInterval = null
  }
})



/**
 * Watch for modal show state and initial eligibility result
 * Set appropriate modal state based on eligibility check from parent
 */
watch([() => props.show, () => props.initialEligibilityResult], ([show, eligibilityResult]) => {
  if (show && eligibilityResult !== null) {
    if (eligibilityResult === false) {
      modalState.value = TransferOutModalState.NOT_ELIGIBLE_SIMPLE
    } else {
      modalState.value = TransferOutModalState.REGISTRAR_SELECTION
    }
  }
}, { immediate: true })

/**
 * Watch for modal close (including ESC key) and ensure cleanup happens
 */
watch(() => props.show, (newValue, oldValue) => {
  // If modal was closed (from true to false), ensure cleanup happens
  if (oldValue === true && newValue === false) {
    // Reset all state after a short delay to allow modal animation
    setTimeout(() => {
      formModel.registrar = null
      formModel.reasonSelection = null
      formModel.reason = ''
      modalState.value = TransferOutModalState.REGISTRAR_SELECTION
      isLocked.value = true
      displayLocked.value = true
      isErrorWhileUpdateLockStatus.value = false
      isFetchingAuthCode.value = false
      authCodeRequestState.value = 'idle'
    }, 1000)
  }
})

/**
 * Reason options for transfer out
 */
const reasonOptions = [
  { labelKey: 'transferOut.reasonOptions.missingFeatures', value: 'missing_features' },
  { labelKey: 'transferOut.reasonOptions.notEnoughValue', value: 'not_enough_value' },
  { labelKey: 'transferOut.reasonOptions.higherRenewalPrice', value: 'higher_renewal_price' },
  { labelKey: 'transferOut.reasonOptions.somethingElse', value: 'something_else' },
]

/**
 * Form validation rules computed based on current modal state
 * Each step has its own validation requirements
 */
const formRules = computed(() => {
  switch (modalState.value) {
    case TransferOutModalState.REGISTRAR_SELECTION:
      return {
        registrar: [
          {
            required: true,
            message: t('transferOut.validation.pleaseSelectRegistrar'),
            trigger: 'change',
          },
        ],
      }
    case TransferOutModalState.REASON_CAPTURE:
      return {
        reasonSelection: [
          {
            required: true,
            message: t('transferOut.validation.pleaseSelectOneReason'),
            trigger: 'change',
          },
        ],
        reason: [
          {
            required: true,
            message: t('transferOut.validation.commentsRequired'),
            trigger: 'blur',
          },
        ],
      }
    default:
      return {}
  }
})
const showModal = computed({
  get: () => props.show,
  set: (value: boolean) => emit('update:show', value),
})
const selectedRegistrar = computed(() => {
  return REGISTRAR_OPTIONS.find((registrar) => registrar.value === formModel?.registrar)
})
const modalTitle = computed(() => {
  switch (modalState.value) {
    case TransferOutModalState.REGISTRAR_SELECTION:
      return t('transferOut.modalTitle')
    case TransferOutModalState.CONFIRM_PROCEED:
      return formModel?.registrar === "other"
        ? t('transferOut.butWait')
        : `${selectedRegistrar?.value?.label}! ${t('transferOut.butWait')}`
    case TransferOutModalState.REASON_CAPTURE:
      return t('transferOut.stillWantToTransfer')
    case TransferOutModalState.CHECKING:
      return t('transferOut.modalTitle')
    case TransferOutModalState.TRANSFER_READY:
    case TransferOutModalState.CONTACT_SUPPORT:
      return t('transferOut.readyForTransferTitle')
    case TransferOutModalState.NOT_ELIGIBLE:
    case TransferOutModalState.NOT_ELIGIBLE_SIMPLE:
      return t('transferOut.notReadyForTransferTitle')
    default:
      return t('transferOut.modalTitle')
  }
})
const showFooter = computed(() => {
  return [
    TransferOutModalState.REGISTRAR_SELECTION,
    TransferOutModalState.CONFIRM_PROCEED, 
    TransferOutModalState.REASON_CAPTURE,
    TransferOutModalState.CHECKING
  ].includes(modalState.value)
})

/**
 * Handle modal close - cleanup is handled by the watcher
 */
const handleClose = () => {
  showModal.value = false
}
/**
 * Handle continue button click for different modal states
 * Manages the multi-step flow through the transfer process
 */
const handleContinue = async () => {
  switch (modalState.value) {
    case TransferOutModalState.REGISTRAR_SELECTION:
      try {
        // Validate registrar selection only
        await formRef.value?.getForm()?.validate()

        isCheckingEligibility.value = true

        // Always create transfer request (backend handles it with upsert)
        const resp = await DomainService.createDomainTransferOutRequest(props.domainDetails._id, {
          domain: props.domainDetails.domain,
          registrar: formModel.registrar,
          locationId: locationId as string,
        })

        // Store response to access isReasonSubmitted in confirm-proceed step
        isReasonSubmitted.value = resp.data.isReasonSubmitted

        // Check for special cases that require support
        if (
          formModel?.registrar === 'cloudflare' ||
          props.domainDetails?.domain?.endsWith('.uk')
        ) {
          modalState.value = TransferOutModalState.CONTACT_SUPPORT
        } else {
          modalState.value = TransferOutModalState.CONFIRM_PROCEED
        }
      } catch (errors) {
        console.error('Registrar selection validation failed:', errors)
      } finally {
        isCheckingEligibility.value = false
      }
      break
      
    case TransferOutModalState.CONFIRM_PROCEED:
      // Skip reason capture if reason already submitted
      if (isReasonSubmitted.value) {
        // Proceed directly to checking eligibility and then transfer ready
        isCheckingEligibility.value = true
        try {
          await fetchDomainLockStatus()
          modalState.value = TransferOutModalState.TRANSFER_READY
        } catch (error) {
          console.error('Failed to fetch domain lock status:', error)
        } finally {
          isCheckingEligibility.value = false
        }
      } else {
        modalState.value = TransferOutModalState.REASON_CAPTURE
      }
      break
      
    case TransferOutModalState.REASON_CAPTURE:
      try {
        // Validate reason selection (required) and comments (required only if "something else" is selected)
        await formRef.value?.getForm()?.validate()
        
        isCheckingEligibility.value = true
        
        // Update transfer out request with reason data
        const reasonText = formModel.reasonSelection === 'something_else' 
          ? formModel.reason 
          : t(reasonOptions.find(option => option.value === formModel.reasonSelection)?.labelKey || '')

        
        await DomainService.createDomainTransferOutRequest(props.domainDetails._id, {
          domain: props.domainDetails.domain,
          reason: formModel.reasonSelection,
          registrar: formModel.registrar,
          comments: formModel.reason,
          locationId: locationId as string,
        })
        
        // Fetch domain lock status for final step
        await fetchDomainLockStatus()
        
        modalState.value = TransferOutModalState.TRANSFER_READY
      } catch (error) {
        console.error('Failed to create transfer request:', error)
      } finally {
        isCheckingEligibility.value = false
      }
      break
  }
}
const handleUpdateLockStatus = async (locked: boolean) => {
  try {
    isLoadingLockStatus.value = true
    isErrorWhileUpdateLockStatus.value = false
    displayLocked.value = locked
    
    await DomainService.updateDomainLockStatus(props.domainDetails._id, {
      locked,
    })
    
    // Update actual state only after operation succeeds
    await fetchDomainLockStatus()
  } catch (error) {
    console.error('Failed to update lock status:', error)
    isErrorWhileUpdateLockStatus.value = true
    // Revert display state to match actual state
    displayLocked.value = isLocked.value
  } finally {
    isLoadingLockStatus.value = false
  }
}

const fetchDomainLockStatus = async () => {
  try {
    const { data } = await DomainService.getDomainLockStatus(
      props.domainDetails._id
    )
    isLocked.value = data?.locked ?? true
    displayLocked.value = data?.locked ?? true
    if(data.nextAvailableTime) {
      nextAvailableRequestAt.value = new Date(data.nextAvailableTime);
      authCodeRequestState.value = 'success'
    }
  } catch (error) {
    isLocked.value = true
    displayLocked.value = true
    console.error('Failed to fetch domain lock status:', error)
  }
}
const handleContactSupport = () => {
  // open contact support drawer
  emit('show-support-drawer')
}

/**
 * Fetch auth code when user clicks the "Get Auth Code" button
 * This will request the auth code to be sent via email (success/failure response only)
 */
const handleFetchAuthCode = async () => {
  try {
    isFetchingAuthCode.value = true
    authCodeRequestState.value = 'idle'
    
    const { data } = await DomainService.requestAuthCodeForDomainTransferOut(props.domainDetails._id);
    
    const isSuccess = data.success;
    if(data.nextAvailableTime) {
      nextAvailableRequestAt.value = new Date(data.nextAvailableTime);
    }
    if (isSuccess) {
      authCodeRequestState.value = 'success'
    } else {
      authCodeRequestState.value = 'error'
    }
  } catch (error) {
    console.error('Failed to request auth code:', error)
    authCodeRequestState.value = 'error'
  } finally {
    isFetchingAuthCode.value = false
  }
}

const handleCloseError = () => {
  isErrorWhileUpdateLockStatus.value = false
  if(authCodeRequestState.value === 'error') {
    authCodeRequestState.value = 'idle'
  }
}
</script>

<template>
  <UIModal
    v-model:show="showModal"
    :width="560"
    :mask-closable="true"
    :close-on-esc="true"
    :modal-aria-label="t('transferOut.accessibility.modalAriaLabel')"
    class="transfer-domain-modal"
  >
    <template #header>
      <UIModalHeader
        id="transfer-domain-modal-header"  
        class="transfer-out-domain-modal-header"
      >
        <template #customHeader>
          <div class="flex justify-between w-full">
            <UIText id="transfer-domain-modal-title" size="3xl" weight="semibold" class=" text-gray-900" v-if="props.domainDetails.domain">
              {{ modalTitle }}
            </UIText>
            <UIButton id="transfer-domain-modal-close-button h-7" circle text @click="handleClose">
              <template #icon>
                <XCloseIcon class="w-5 h-5 text-gray-500" />
              </template>
            </UIButton>
          </div>
          <UIText id="transfer-domain-modal-description" size="lg" weight="regular" class=" text-gray-600" v-if="props.domainDetails.domain">
            {{ props.domainDetails.domain }}
          </UIText>
        </template>
      </UIModalHeader>
    </template>
    <UIModalContent>
      <!-- Registrar Selection -->
      <UIForm
        v-if="modalState === TransferOutModalState.REGISTRAR_SELECTION"
        id="transfer-domain-registrar-form"
        ref="formRef"
        :model="formModel"
        :rules="formRules"
      >
        <div>
          <UIFormItem
            :label="t('transferOut.selectRegistrarLabel')"
            path="registrar"
            required
          >
            <UISelect
              id="transfer-domain-registrar-select"
              v-model:value="formModel.registrar"
              :options="REGISTRAR_OPTIONS"
              :placeholder="t('transferOut.selectRegistrarPlaceholder')"
              size="large"
              :filterable="true"
            />
          </UIFormItem>
        </div>
      </UIForm>

      <!-- Confirm Proceed -->
      <div v-else-if="modalState === TransferOutModalState.CONFIRM_PROCEED" class="space-y-4">
        <div class="flex flex-col gap-4 mb-8">
          <div 
            v-for="benefit in benefits"
            :key="benefit.titleKey"
            class="flex items-center gap-3"
          >
            <div
              class="rounded-full p-[10px] flex-shrink-0 h-10 w-10 flex items-center justify-center"
              :class="[benefit.bgColor]"
              aria-hidden="true"
            >
              <component 
                :is="benefit.icon" 
                aria-hidden="true"
                :class="[benefit.icon === Dataflow01Icon ? 'transform rotate-90' : '', 'w-5 h-5', benefit.iconColor]"
              />
            </div>
            <div>
              <UIText id="transfer-domain-benefit-title" size="lg" weight="semibold" class="text-gray-700">{{ t(benefit.titleKey) }}</UIText>
              <UIText id="transfer-domain-benefit-description" size="lg" weight="regular" class="text-gray-700">{{ t(benefit.descriptionKey) }}</UIText>
            </div>
          </div>
        </div>
      </div>

      <!-- Reason Capture -->
      <UIForm
        v-else-if="modalState === TransferOutModalState.REASON_CAPTURE"
        id="transfer-domain-reason-form"
        ref="formRef"
        :model="formModel"
        :rules="formRules"
      >
        <div class="flex flex-col gap-4">
          <!-- Reason Selection -->
          <UIFormItem 
            :label="t('transferOut.formLabels.letUsKnowWhy')" 
            path="reasonSelection"
            required
          >
            <UIRadioGroup
              id="transfer-domain-reason-selection"
              v-model:value="formModel.reasonSelection"
              class="space-y-3"
            >
              <UIRadio
                v-for="option in reasonOptions"
                :key="option.value"
                :id="`reason-option-${option.value}`"
                :value="option.value"
                :label="t(option.labelKey)"
                class="w-full"
              />
            </UIRadioGroup>
          </UIFormItem>

          <!-- Comments Field -->
          <UIFormItem 
            :label="t('transferOut.formLabels.comments')" 
            path="reason"
            :required="formModel.reasonSelection === 'something_else'"
          >
            <UIInput
              id="transfer-domain-comments-textarea"
              v-model="formModel.reason"
              type="textarea"
              :placeholder="t('transferOut.formLabels.commentsPlaceholder')"
              :rows="4"
              :autosize="false"
              :maxlength="500"
              :show-count="true"
            />
          </UIFormItem>
        </div>
      </UIForm>

      <!-- Not Eligible Simple State -->
      <div v-else-if="modalState === TransferOutModalState.NOT_ELIGIBLE_SIMPLE" class="space-y-4">
        <div>
          <UIText id="transfer-domain-not-eligible-description" size="lg" weight="medium" class="text-gray-900 mb-2">
            {{ t('transferOut.notEligibleDescription') }}
          </UIText>
          <UIText id="transfer-domain-not-eligible-reason-1" size="lg" weight="regular" class="text-gray-600">
            -> {{ t('transferOut.notEligibleReason1') }}
          </UIText>
          <UIText id="transfer-domain-not-eligible-reason-2" size="lg" weight="regular" class="text-gray-600">
            -> {{ t('transferOut.notEligibleReason2') }}
          </UIText>
          <UIText id="transfer-domain-not-eligible-reason-3" size="lg" weight="regular" class="text-gray-600">
            -> {{ t('transferOut.notEligibleReason3') }}
          </UIText>
        </div>
      </div>

      <!-- Lock/Unlock State -->
      <div v-else-if="modalState === TransferOutModalState.TRANSFER_READY" class="space-y-4">
        <div class="flex items-start justify-between">
          <div class="flex-1">
            <div class="flex items-center gap-1 mb-1">
              <template v-if="displayLocked">
                <Lock01Icon class="w-5 h-5 text-red-600" />
                <UITextMdMedium class="text-red-600">{{
                  t('transferOut.locked')
                }}</UITextMdMedium>
              </template>
              <template v-else>
                <LockUnlocked01Icon class="w-5 h-5 text-green-600" />
                <UITextMdMedium class="text-green-600">{{
                  t('transferOut.unlocked')
                }}</UITextMdMedium>
              </template>
            </div>
            <UITextSmNormal class="text-gray-500" v-if="displayLocked">
              {{ t('transferOut.unlockDomainDescription') }}
            </UITextSmNormal>
          </div>
          <UISwitch
            id="domain-unlock-switch"
            v-model:value="displayLocked"
            @change="handleUpdateLockStatus"
            :loading="isLoadingLockStatus"
            :aria-label="displayLocked ? t('transferOut.accessibility.unlockDomain') : t('transferOut.accessibility.lockDomain')"
          />
        </div>

        <!-- Error card for failed lock status update or failed auth code request -->
        <UIAlert
          id="transfer-domain-out-error-alert"
          class="transfer-domain-out-error-alert"
          type="default"
          v-if="isErrorWhileUpdateLockStatus || authCodeRequestState === 'error'"
          @close="handleCloseError"
        >
          <template #title>
            <UIText id="transfer-domain-out-error-title" size="lg" weight="semibold" class="text-gray-700">{{ t('transferOut.errorTitle') }}</UIText>
          </template>
          <template #content>
            <UIText id="transfer-domain-out-error-description" size="lg" weight="regular" class="text-gray-600">
              {{ t('transferOut.errorDescription') }}
            </UIText>
            <UIButton
              v-if="agencyTypeUser"
              id="contact-support-button"
              :text="true"
              size="medium"
              class="mt-3"
              @click="handleContactSupport"
            >
              <HelpCircleIcon class="w-5 h-5 mr-2" />
              <UIText id="transfer-domain-out-error-contact-support-button" size="lg" weight="semibold" class="text-primary-700">{{
                t('transferOut.contactSupport')
              }}</UIText>
            </UIButton>
          </template>
        </UIAlert>

        <div v-if="!isLocked" class="space-y-4">
          <!-- Auth Code section -->
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <Key01Icon class="w-5 h-5 text-gray-700" />
              <UIText id="transfer-domain-out-auth-code-title" size="2xl" weight="regular" class="text-gray-900">
                {{ t('domainTransfer.authCode') }}
              </UIText>
            </div>
            <UIButton
              id="fetch-auth-code-button"
              type="primary"
              size="medium"
              :loading="isFetchingAuthCode"
              :disabled="isFetchingAuthCode || (authCodeRequestState === 'success' && !!nextAuthCodeAvailableIn)"
              @click="handleFetchAuthCode"
            >
              {{ t('transferOut.getCode') }}
            </UIButton>
          </div>

          <!-- Success message for successful auth code request -->
          <UIAlert
            v-if="authCodeRequestState === 'success' &&  !!nextAuthCodeAvailableIn"
            id="auth-code-request-success-alert"
            type="success"
            class="mt-4 text-success-700"
            :closable="false"
          >
            <template #title>
              <UITextSmMedium>{{ t('transferOut.codeRequested') }}</UITextSmMedium>
            </template>
            <template #content>
              <UITextSmNormal>
                <i18n-t keypath="domainResellingApp.transferOut.authCodeRequestedSuccessMessage" tag="span">
                  <template #timeRemaining>
                    <span class="font-semibold">{{ nextAuthCodeAvailableIn }}</span>
                  </template>
                </i18n-t>
              </UITextSmNormal>
            </template>
          </UIAlert>
        </div>
      </div>

      <!-- Contact Support State -->
      <div v-else-if="modalState === TransferOutModalState.CONTACT_SUPPORT" class="flex flex-col gap-3">
        <UITextSmNormal class="text-gray-700">
          {{ t('transferOut.errorDescription') }}
        </UITextSmNormal>
        <UIButton
          v-if="agencyTypeUser"
          id="contact-support-button"
          type="primary"
          size="medium"
          class="w-fit"
          @click="handleContactSupport"
        >
          <HelpCircleIcon class="w-5 h-5 mr-2" />
          {{ t('transferOut.contactSupport') }}
        </UIButton>
      </div>

      <!-- Not Eligible State -->
      <div v-else-if="modalState === TransferOutModalState.NOT_ELIGIBLE" class="space-y-2">
        <UITextSmMedium class="text-gray-700">
          {{ t('transferOut.notEligibleDescription') }}
        </UITextSmMedium>
        <div class="space-y-1">
          <UITextSmNormal class="text-gray-500">
            -> {{ t('transferOut.notEligibleReason1') }}
          </UITextSmNormal>
          <UITextSmNormal class="text-gray-500">
            -> {{ t('transferOut.notEligibleReason2') }}
          </UITextSmNormal>
          <UITextSmNormal class="text-gray-500">
            -> {{ t('transferOut.notEligibleReason3') }}
          </UITextSmNormal>
        </div>
      </div>
    </UIModalContent>

    <template v-if="showFooter" #footer>
      <UIModalFooter
        id="transfer-domain-modal-footer"
        class="transfer-out-domain-modal-footer"
        :positive-text="t('transferOut.continue')"
        :negative-text="t('cancel')"
        :loading="isCheckingEligibility"
        :disabled="isCheckingEligibility"
        @positive-click="handleContinue"
        @negative-click="handleClose"
      />
    </template>
  </UIModal>
</template>

<style scoped>

/* Lower z-index for this modal so support drawer can appear on top */
:global(.n-modal-container) {
  z-index: 998 !important;
}

:global(
  .transfer-out-domain-modal-header.hl-modal-heading .title 
    ) {
      padding-bottom: 0px;
      font-family: Inter;
      font-size: 18px;
      font-style: normal;
      font-weight: 600;
      line-height: 28px;
    }
:global(
  .transfer-out-domain-modal-header.hl-modal-heading :deep(.n-form-item-label__text)
    ) {
      color: var(--Gray-700, #344054);
      font-family: Inter !important;
      font-size: 14px !important;
      font-style: normal !important;
      font-weight: 500 !important;
      line-height: 20px !important;
    }
:global(
  .transfer-out-domain-modal-header.hl-modal-heading .n-base-selection-placeholder__inner
    ) {
      color: var(--Gray-500, #667085);
      font-family: Inter;
      font-size: 16px;
      font-style: normal;
      font-weight: 400;
      line-height: 24px;
    }
:global(
  .transfer-out-domain-modal-footer.hl-modal-footer-actions
    ) {
      margin-top: 0px !important;
    }
:global(
  #transfer-domain-out-error-alert.n-alert .title
    ) {
      margin-bottom: 4px !important;
    }

</style>
