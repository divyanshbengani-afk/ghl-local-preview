import { useDomainTransfer } from '@/composition/useDomainTransfer'
import { useEnableDomainPurchase } from '@/composition/useEnableDomainPurchase'
import { DOMAIN_TRANSFER_UNAVAILABILITY_REASONS } from '@/types/domain'
import { DomainHub } from '@/types/domain-hub'
import { getCurrentInstance, reactive } from 'vue'

interface UseTransferInProps {
  domainDetails: DomainHub
}

export const useTransferIn = ({ domainDetails }: UseTransferInProps) => {
  const { emit } = getCurrentInstance()
  const { isFeatureEnabled, isDomainTransferEnabled } = useEnableDomainPurchase()
  const { checkDomainTransferConditions } = useDomainTransfer()

  const transferDomainState = reactive<{
    showUnavailabilityReasonModal: boolean
    unavailabilityReason?: DOMAIN_TRANSFER_UNAVAILABILITY_REASONS
    isCheckingEligibility: boolean
    domainRegistrationDate?: string
  }>({
    showUnavailabilityReasonModal: false,
    unavailabilityReason: undefined,
    isCheckingEligibility: false,
    domainRegistrationDate: undefined,
  })

  const handleShowTransferInDomain = async () => {
    if (domainDetails.transferId) {
      emit('onShowTransferInDomain', domainDetails)
      return
    }
    
    try {
      transferDomainState.isCheckingEligibility = true
      const response = await checkDomainTransferConditions({
        domain: domainDetails.domain,
      })
      
      if (response?.transferrableWithoutLock) {
        emit('onShowTransferInDomain', domainDetails)
      } else {
        transferDomainState.unavailabilityReason = response?.domainTransferUnavailabilityReason
        transferDomainState.domainRegistrationDate = response?.domainRegistrationDate
        transferDomainState.showUnavailabilityReasonModal = true
      }
    } catch (error) {
      console.error(error)
    } finally {
      transferDomainState.isCheckingEligibility = false
    }
  }

  return {
    // Feature flags
    isFeatureEnabled,
    isDomainTransferEnabled,
    
    // State
    transferDomainState,
    
    // Methods
    handleShowTransferInDomain,
  }
}
