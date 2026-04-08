import {
  FunnelServices,
  RebellingConfigResponse,
} from '@/service/FunnelService'
import { computed, inject, ref } from 'vue'

import { useRoute } from 'vue-router'

const billingConfig = ref<RebellingConfigResponse>()
const billingConfigAtCompanyLevel = ref<RebellingConfigResponse>()
const companyConfigError = ref(false)
const locationConfigError = ref(false)
const isLoadingConfigs = ref(false)

export const useFunnelDomainsHelper = () => {
  const store = inject<any>('store')
  const route = useRoute()
  const companyId = store?.state?.company?.company?.id
  const user = store?.state?.user?.user

  const locationId = route?.params?.location_id as string

  const fetchBillingConfig = async (params: {
    entityId: string
    entityType: 'COMPANY' | 'LOCATION'
    product: string
    companyId: string
  }) => {
    try {
      const { data } = await FunnelServices.checkForResellingBillingPlan(
        params.entityId,
        params.entityType,
        params.product,
        params.companyId
      )
      return { data, error: null }
    } catch (error) {
      console.error('Error fetching billing config:', error)
      return { data: null, error }
    }
  }

  const fetchCompanyBillingConfig = async () => {
    const result = await fetchBillingConfig({
      entityId: companyId,
      entityType: 'COMPANY',
      product: 'domainPurchase',
      companyId,
    })
    billingConfigAtCompanyLevel.value = result.data
    companyConfigError.value = !!result.error
  }

  const fetchLocationBillingConfig = async () => {
    const result = await fetchBillingConfig({
      entityId: locationId,
      entityType: 'LOCATION',
      product: 'domainPurchase',
      companyId,
    })
    billingConfig.value = result.data
    locationConfigError.value = !!result.error
  }

  const initializeBillingConfigs = async () => {
    isLoadingConfigs.value = true
    companyConfigError.value = false
    locationConfigError.value = false

    try {
      await Promise.all([
        fetchCompanyBillingConfig(),
        fetchLocationBillingConfig(),
      ])
    } finally {
      isLoadingConfigs.value = false
    }
  }

  const showPurchaseDomainBtn = computed(() => {
    // If configs are still loading or there are errors, don't show the button
    if (isLoadingConfigs.value) {
      return false
    }

    if (companyConfigError.value || locationConfigError.value) {
      return false
    }

    const companyOptIn =
      billingConfigAtCompanyLevel.value?.data?.[0]?.config?.optIn
    const locationOptIn = billingConfig.value?.data?.[0]?.config?.optIn

    // Hide button when:
    // 1. Company opt-in is true AND location opt-in is false OR
    // 2. Company opt-in is false AND both (user type is not agency AND user role is not admin)

    if (companyOptIn === true && locationOptIn === false) {
      return false
    } else if (
      companyOptIn === false &&
      (user?.type !== 'agency' || user?.role !== 'admin')
    ) {
      return false
    } else {
      return true
    }
  })

  const isPurchaseDomainNavigationAllowed = computed(() => {
    // If configs are still loading or there are errors, don't allow navigation
    if (isLoadingConfigs.value || companyConfigError.value) {
      return false
    }

    // Get opt-in status from company level config
    const companyOptIn =
      billingConfigAtCompanyLevel.value?.data?.[0]?.config?.optIn ?? false

    // If company hasn't opted in, domain purchase navigation is not allowed
    if (!companyOptIn) {
      return false
    }

    // Company has opted in and location hasn't opted out
    return true
  })

  return {
    showPurchaseDomainBtn,
    initializeBillingConfigs,
    isPurchaseDomainNavigationAllowed,
    billingConfig,
    isLoadingConfigs,
    companyConfigError,
    locationConfigError,
  }
}
