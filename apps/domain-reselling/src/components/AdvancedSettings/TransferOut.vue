<script setup lang="ts">
import { DomainService } from '@/service/DomainService';
import { DomainHub } from '@/types/domain-hub';
import {
  UIButton,
  UIText
} from '@gohighlevel/ghl-ui';
import { computed, inject, ref } from 'vue';
import { useVueI18n } from '@/plugin/vue-i18n';
import TransferOutDomainModal from './TransferOutDomainModal.vue';

const props = defineProps<{
  domainDetails: DomainHub
}>()

const t = useVueI18n()
const emitter = inject<any>('emitter')

const showTransferModal = ref(false)
const isCheckingEligibility = ref(false)
const initialEligibilityResult = ref<boolean | null>(null)
const existingRegistrar = ref<string | null>(null)
const existingReason = ref<string | null>(null)

/**
 * Check if domain is eligible for transfer out
 * This is called immediately when user clicks the transfer button
 */
const checkTransferEligibility = async (): Promise<boolean> => {
  try {
    const response = await DomainService.checkDomainTransferEligibility(props.domainDetails._id)
    return response.data?.canTransfer ?? false
  } catch (error) {
    console.error('Failed to check transfer eligibility:', error)
    // Default to not eligible if check fails
    return false
  }
}

/**
 * Handle the "Transfer to Another Registrar" button click
 * Check eligibility, then open modal with appropriate state
 */
const handleProceedClick = async () => {
  isCheckingEligibility.value = true
  try {
    // Check eligibility
    const isEligible = await checkTransferEligibility()
    
    initialEligibilityResult.value = isEligible
    showTransferModal.value = true
  } catch (error) {
    console.error('Error checking eligibility:', error)
    // Still show modal but with not eligible state
    initialEligibilityResult.value = false
    showTransferModal.value = true
  } finally {
    isCheckingEligibility.value = false
  }
}

const transferToAnotherRegistrarButtonText = computed(() => {
  return isCheckingEligibility.value ? t('transferOut.checkingEligibility') : t('transferOut.transferToAnotherRegistrar')
})

/**
 * Handle the show-support-drawer event from TransferOutDomainModal
 * Emit the event to the global emitter so the parent application can handle it
 */
const handleShowSupportDrawer = () => {
  emitter.emit('show-support-drawer')
}
</script>

<template>
  <div class="flex items-start justify-between">
    <UIButton 
      id="transfer-to-another-registrar-button" 
      type="text" 
      size="medium" 
      :loading="isCheckingEligibility"
      :disabled="isCheckingEligibility"
      class="p-0"
      @click="handleProceedClick"
    >
      <UIText size="lg" weight="semibold" class="text-gray-900 underline" id="transfer-to-another-registrar-button-text">
        {{ transferToAnotherRegistrarButtonText }}
      </UIText>
    </UIButton>
    
    <TransferOutDomainModal
      v-model:show="showTransferModal"
      :domain-details="domainDetails"
      :initial-eligibility-result="initialEligibilityResult"
      :existing-registrar="existingRegistrar"
      :existing-reason="existingReason"
      @show-support-drawer="handleShowSupportDrawer"
    />
  </div>
</template>

<style scoped></style>