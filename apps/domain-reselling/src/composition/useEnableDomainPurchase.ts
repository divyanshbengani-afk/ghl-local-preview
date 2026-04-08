import {
  DomainService,
  type RebellingConfigResponse,
} from '@/service/DomainService'
import { computed, inject, ref } from 'vue'
import { useRoute } from 'vue-router'
const billingConfig = ref<RebellingConfigResponse>()
const billingConfigAtCompanyLevel = ref<RebellingConfigResponse>()
const showModal = ref(false)
const companyConfigError = ref(false)
const locationConfigError = ref(false)
const isLoadingConfigs = ref(false)

export const useEnableDomainPurchase = () => {
  const store = inject<any>('store')
  const route = useRoute()
  const user = store?.state?.user?.user
  const companyId = store?.state?.company?.company?.id

  const locationId = route?.params?.location_id as string

  const DOMAIN_PURCHASE_MODAL_PREFERENCE_KEY = `domain-purchase-modal-${user?.id}`

  const hasSeenModal = () => {
    return localStorage.getItem(DOMAIN_PURCHASE_MODAL_PREFERENCE_KEY) === 'true'
  }

  const saveModalPreference = () => {
    localStorage.setItem(DOMAIN_PURCHASE_MODAL_PREFERENCE_KEY, 'true')
  }

  const fetchBillingConfig = async (params: {
    entityId: string
    entityType: 'COMPANY' | 'LOCATION'
    product: string
    companyId: string
  }) => {
    try {
      const { data } = await DomainService.checkForResellingBillingPlan(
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

  const showDomainPurchaseModal = computed(() => {
    return (
      billingConfigAtCompanyLevel.value?.data?.[0]?.config?.optIn === false &&
      user?.type === 'agency' &&
      user?.role === 'admin' &&
      !route?.query?.domainConnect
    )
  })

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

    if (showDomainPurchaseModal.value && !hasSeenModal()) {
      showModal.value = true
    }
  }

  /**
   * Purchase Domain Button Visibility. Show button only in two cases -
   * - If domain purchase is enabled at location level and company level, or
   * - If domain purchase is not enabled at company level and user is agency admin
   *
   * Note: This is also used to determine if `PurchaseOrTransferBenefits` or `TransferBenefits` should be shown
   */
  const showPurchaseDomainBtn = computed(() => {
    if (isLoadingConfigs.value) {
      return false
    }

    if (companyConfigError.value || locationConfigError.value) {
      return false
    }

    const companyOptIn =
      billingConfigAtCompanyLevel.value?.data?.[0]?.config?.optIn
    const locationOptIn = billingConfig.value?.data?.[0]?.config?.optIn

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

  const handleModalVisibilityChange = (value: boolean) => {
    showModal.value = value
  }

  const handleConfigUpdated = async () => {
    await initializeBillingConfigs()
  }

  /**
   * is domain purchase enabled at location level
   */
  const isFeatureEnabled = computed(() => {
    return billingConfig.value?.data?.[0]?.config?.optIn === true
  })

  /**
   * is domain purchase enabled at company level
   */
  const isFeatureEnabledAtCompanyLevel = computed(() => {
    return billingConfigAtCompanyLevel.value?.data?.[0]?.config?.optIn === true
  })

  /**
   * is domain transfer enabled in labs
   */
  const isDomainTransferEnabled = computed(() => {
    return (
      store?.getters?.['featureFlags/getForLocation']?.('domains.transfer') ??
      false
    )
  })

  return {
    showModal,
    showDomainPurchaseModal,
    showPurchaseDomainBtn,
    initializeBillingConfigs,
    saveModalPreference,
    handleModalVisibilityChange,
    handleConfigUpdated,
    billingConfig,
    billingConfigAtCompanyLevel,
    isFeatureEnabled,
    isDomainTransferEnabled,
    isLoadingConfigs,
    companyConfigError,
    locationConfigError,
    isFeatureEnabledAtCompanyLevel,
  }
}
