import { TransferService } from '@/service/DomainTransferService'
import { DOMAIN_TRANSFER_UNAVAILABILITY_REASONS } from '@/types/domain'
import { useRoute } from 'vue-router'
export const useDomainTransfer = () => {
  const route = useRoute()
  const locationId = route?.params?.location_id as string
  
  const checkDomainTransferConditions = async (payload: {
    domain: string
    authCode?: string
    checkZone?: boolean
  }): Promise<{
    domainName: string;
    /**
     * True means success for transfer-in flow
    */
    transferrableWithoutLock: boolean;
    transferrable: boolean;
    isLocked: boolean;
    isAuthCodeValid: boolean;
    /**
     * - Primary reason the transfer is blocked, chosen by priority.
     * - Falls back to DOMAIN_TRANSFER_UNAVAILABILITY_REASONS.UNKNOWN.
     * - Undefined when transferrableWithoutLock is true.
     */
    domainTransferUnavailabilityReason: DOMAIN_TRANSFER_UNAVAILABILITY_REASONS;
    /**
     * Transfer ID of the pending transfer (if domain is in transfer pending state and current location is the same as the location of the pending transfer)
     */
    pendingTransferId: string | null;
    /**
     * Domain registration date - only populated when unavailability reason is TRANSFER_PROHIBITED_DOMAIN_OUTSIDE_TRANSFER_WINDOW
     */
    domainRegistrationDate?: string;
}> => {
    try {
      const response = await TransferService.checkDomainTransferConditions({
        locationId,
        domain: payload.domain,
        checkZone: payload?.checkZone ?? false,
        authCode: payload?.authCode,
      })

      let transferrableWithoutLock = false

      if (response?.data?.messages) {
        const filteredMessages = response.data.messages.filter(
          message =>
            message !==
            DOMAIN_TRANSFER_UNAVAILABILITY_REASONS.TRANSFER_PROHIBITED_DOMAIN_LOCKED
        )
        if (filteredMessages.length === 0) {
          transferrableWithoutLock = true
        }
      }

      const isLocked =
        response?.data?.messages?.includes(
          DOMAIN_TRANSFER_UNAVAILABILITY_REASONS.TRANSFER_PROHIBITED_DOMAIN_LOCKED
        ) ?? true

      const isAuthCodeValid = isLocked
        ? false
        : !(
            response?.data?.messages?.includes(
              DOMAIN_TRANSFER_UNAVAILABILITY_REASONS.TRANSFER_PROHIBITED_INVALID_AUTH_CODE
            ) ?? true
          )

      const reasonOrder = [
        DOMAIN_TRANSFER_UNAVAILABILITY_REASONS.TRANSFER_PROHIBITED_DOMAIN_OUTSIDE_TRANSFER_WINDOW,
        DOMAIN_TRANSFER_UNAVAILABILITY_REASONS.TRANSFER_PROHIBITED_DOMAIN_UNSUPPORTED,
        DOMAIN_TRANSFER_UNAVAILABILITY_REASONS.TRANSFER_PROHIBITED_DOMAIN_ON_CLOUDFLARE,
        DOMAIN_TRANSFER_UNAVAILABILITY_REASONS.TRANSFER_PROHIBITED_REGISTRY_STATUS,
        DOMAIN_TRANSFER_UNAVAILABILITY_REASONS.TRANSFER_PROHIBITED_DOMAIN_MAX_TERM,
        ];
        
      const domainTransferUnavailabilityReason = transferrableWithoutLock ? undefined : reasonOrder.find(message => response?.data?.messages?.includes(message)) || DOMAIN_TRANSFER_UNAVAILABILITY_REASONS.UNKNOWN;

      // Fetch domain registration date if needed for transfer window calculation
      let domainRegistrationDate: string | undefined
      if (domainTransferUnavailabilityReason === DOMAIN_TRANSFER_UNAVAILABILITY_REASONS.TRANSFER_PROHIBITED_DOMAIN_OUTSIDE_TRANSFER_WINDOW) {
        try {
          const domainInfo = await fetchDomainInfo(payload.domain)
          domainRegistrationDate = domainInfo?.registerDate
        } catch (error) {
          console.error('Error fetching domain registration date:', error)
        }
      }

      return {
        domainName: payload.domain,
        transferrableWithoutLock,
        transferrable: response?.data?.result?.transferrable ?? false,
        isLocked,
        isAuthCodeValid,
        domainTransferUnavailabilityReason,
        pendingTransferId: null,
        domainRegistrationDate,
      }
    } catch (error) {
      console.error('Error checking domain transfer conditions:', error)

      const reasonOrder = [
        DOMAIN_TRANSFER_UNAVAILABILITY_REASONS.UNSUPPORTED_TLD,
        DOMAIN_TRANSFER_UNAVAILABILITY_REASONS.DOMAIN_TRANSFER_IN_PENDING_STATE,
        ];
      const domainTransferUnavailabilityReason = reasonOrder.find(message => error?.response?.data?.error === message) || DOMAIN_TRANSFER_UNAVAILABILITY_REASONS.UNKNOWN;

      const pendingTransferId = error?.response?.data?.pendingTransferId;
      return {
        domainName: payload.domain,
        transferrableWithoutLock: false,
        transferrable: false,
        isLocked: true,
        isAuthCodeValid: false,
        domainTransferUnavailabilityReason,
        pendingTransferId,
        domainRegistrationDate: undefined,
      }
    }
  }

  const fetchDomainInfo = async (domain: string) => {
    try {
      const response = await TransferService.getDomainInfo({
        domainName: domain,
        locationId,
      })

      return {
        domainName: domain,
        registrar: response.data.registrar || 'Unknown',
        expiry: response.data.expiry || '',
        newExpiry: response.data.newExpiry || '',
        transferFee: response.data.transferFee || 0,
        registerDate: response.data.registerDate || '',
        registrarLink: response.data.registrarLink || '',
        nameServers: response.data.nameServers || [],
      }
    } catch (error) {
      console.error('Error getting domain info:', error)
      return null
    }
  }

  const changeQueryParams = (step: string) => {
    const url = new URL(window.location.href)
    url.searchParams.set('step', step)
    window.history.replaceState({}, '', url)
  }

  const resetQueryParams = () => {
    const url = new URL(window.location.href)
    url.searchParams.delete('step')
    window.history.replaceState({}, '', url)
  }

  return {
    checkDomainTransferConditions,
    changeQueryParams,
    fetchDomainInfo,
    resetQueryParams,
  }
}
