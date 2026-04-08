import { DomainService } from '@/service/DomainService'
import type { DomainHub } from '@/types/domain-hub'
import dayjs from 'dayjs'
import { getPublicSuffix } from 'tldts'
import { computed, ref } from 'vue'

export interface RenewalState {
  status: string
  attempts: number
  renewFailed: boolean
  attemptingRenew: boolean
}

export const useDomainRenewal = (domainDetails: DomainHub | null) => {
  const renewalPrice = ref<number | null>(null)
  const renewalPeriod = ref(1)
  const isUpdating = ref(false)
  const showRenewalModal = ref(false)

  const priceLoading = ref(false)

  const isToggleDisabled = computed(() => {
    if (isUpdating.value) return true
    if (
      dayjs().isAfter(
        dayjs(domainDetails.resellingDetails.expiryAt)
          .subtract(1, 'month')
          .subtract(7, 'days')
      )
    )
      return true

    return false
  })

  const fetchRenewalRecords = async () => {
    if (!domainDetails?.domain || !domainDetails?.locationId) return

    priceLoading.value = true

    try {
      const { data: price } = await DomainService.getRenewalPrice(
        domainDetails.domain,
        domainDetails.locationId,
        domainDetails.companyId
      )

      const tld = getPublicSuffix(domainDetails.domain)

      if (tld === 'ai') {
        renewalPrice.value = price.data.renewal_fee * 2
        renewalPeriod.value = 2
      } else {
        renewalPrice.value = price.data.renewal_fee
        renewalPeriod.value = 1
      }
    } catch (error) {
      console.error('Error fetching renewal price:', error)
    } finally {
      priceLoading.value = false
    }
  }

  const handleAutoRenewChange = async (value: boolean) => {
    if (isToggleDisabled.value || !domainDetails?._id) return

    try {
      isUpdating.value = true
      await DomainService.updateAutoRenew(domainDetails._id, {
        autoRenew: value,
      })
      return true
    } catch (error) {
      console.error('Error updating auto-renew status:', error)
      return false
    } finally {
      isUpdating.value = false
    }
  }

  return {
    renewalPrice,
    renewalPeriod,
    isUpdating,
    showRenewalModal,
    priceLoading,
    isToggleDisabled,
    fetchRenewalRecords,
    handleAutoRenewChange,
  }
}
