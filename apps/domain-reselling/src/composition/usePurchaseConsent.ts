import { useEnableDomainPurchase } from '@/composition/useEnableDomainPurchase'
import { CHECK_AVAILABLE_TLDS, TLD_PURCHASED_VIA } from '@/helper/const'
import { useVueI18n } from '@/plugin/vue-i18n'
import { DomainService } from '@/service/DomainService'
import { Domain } from '@/types/domain'
import { Trash01Icon } from '@gohighlevel/ghl-icons/24/outline'
import { UIButton, UIPerformanceEllipsis, UISelect, UITextSmMedium } from '@gohighlevel/ghl-ui'
import { getDomainWithoutSuffix, getPublicSuffix } from 'tldts'
import { computed, h, inject, ref, Ref } from 'vue'
import { useRoute } from 'vue-router'

export type PurchasedDomain = Domain & { selectedYear: string }

export interface UsePurchaseConsentOptions {
  domainDetails: Ref<Domain>
  hideMainDomain?: Ref<boolean>
  sourceApp: string
  onClose: () => void
  onShowHome: () => void
  onAdditionalTlds?: (data: { tlds: string[]; totalPrice: number }) => void
  onPurchaseSuccess?: (domains: string[]) => void
  onPurchaseError?: (error: { title: string; description?: string }) => void
  sendNotification?: (options: { type: 'default' | 'error' | 'info' | 'success' | 'warning'; title: string; description?: string }) => void
}

export function usePurchaseConsent(options: UsePurchaseConsentOptions) {
  const {
    domainDetails,
    hideMainDomain,
    onClose,
    onShowHome,
    onAdditionalTlds,
    onPurchaseSuccess,
    onPurchaseError,
    sourceApp,
    sendNotification,
  } = options

  const t = useVueI18n()
  const { showPurchaseDomainBtn } = useEnableDomainPurchase()

  const route = useRoute()
  const store = inject<any>('store')
  const locationId = route?.params?.location_id
  const companyId = store?.state?.company?.company?.id
  const user = store?.state?.user?.user

  // Reactive state
  const loading = ref(false)
  const isTermsAndConditionChecked = ref(false)
  const isAgencyAllowed = ref(true)
  const purchasedDomain = ref<PurchasedDomain[]>([])
  const availableAdditionalDomains = ref<Domain[]>([])
  const selectedAdditionalDomains = ref<string[]>([])
  const suggestedDomains = ref<Domain[]>([])
  const isLoadingAdditionalDomains = ref(true)
  const showPriceChangeBanner = ref(false)
  const isLoadingMainDomainPrice = ref(false)
  const isLoadingAdditionalTldPrices = ref(false)

  // Computed
  const aditionalTldSumPrice = computed(() => {
    const selectedDomains = availableAdditionalDomains.value.filter(d => selectedAdditionalDomains.value.includes(d.name))
    const totalPrice = selectedDomains.reduce((acc, domain) => acc + Number(domain.pricing?.registration_fee), 0)
    return Number(totalPrice.toFixed(2))
  })

  const totalPurchasePrice = computed(() => {
    return purchasedDomain.value.reduce((acc, domain) => {
      const years = Number(domain.selectedYear)
      const price = Number(domain.pricing?.registration_fee)
      return acc + price * years
    }, 0)
  })

  const termsAndConditionLabel = computed(() => {
    return t('termsAndConditionLabel', {
      terms_and_conditions: `<a
        target="_blank"
        href="https://www.leadconnectorhq.com/terms2"
        aria-label="${t('purchaseConsent.viewTermsAriaLabel')}"
        data-testid="terms-and-condition-link"
        ><UITextSmMedium class="pl-1 text-primary-500 font-semibold">${t('termsAndConditionLink')}</UITextSmMedium></a>`,
    })
  })

  const isPayButtonDisabled = computed(() => {
    return !isTermsAndConditionChecked.value || purchasedDomain.value.length === 0
  })

  // Methods
  const getDomainPriceOptions = (rowData: Domain) => {
    const tld = getPublicSuffix(rowData.name)
    const basePrice = Number(rowData.pricing?.registration_fee)
    const renewalPrice = Number(rowData.pricing?.renewal_fee)

    // If prices are different, only offer 1 year option
    if (basePrice !== renewalPrice) {
      return [
        {
          label: `$${basePrice.toFixed(2)} / 1 ${t('year')}`,
          value: '1',
        },
      ]
    }

    // Set max years based on TLD
    const maxYear = tld === 'co' ? 5 : 10

    // Create array of year options
    return Array.from({ length: maxYear }, (_, i) => {
      const year = i + 1

      // Skip odd years for .ai domains
      if (tld === 'ai' && year % 2 !== 0) {
        return null
      }

      return {
        label: `$${(basePrice * year).toFixed(2)} / ${year} ${t('year')}`,
        value: year.toString(),
      }
    }).filter(Boolean)
  }

  const removeDomain = (domain: Domain) => {
    purchasedDomain.value = purchasedDomain.value.filter(d => d.name !== domain.name)
    availableAdditionalDomains.value.push(domain)

    // Sort additional domains based on CHECK_AVAILABLE_TLDS order
    availableAdditionalDomains.value.sort((a, b) => {
      const aTld = getPublicSuffix(a.name)
      const bTld = getPublicSuffix(b.name)
      return CHECK_AVAILABLE_TLDS.indexOf(aTld) - CHECK_AVAILABLE_TLDS.indexOf(bTld)
    })

    // Auto-select the domain that was just added back
    if (!selectedAdditionalDomains.value.includes(domain.name)) {
      selectedAdditionalDomains.value.push(domain.name)
    }
  }

  const columnsHeading = computed(() => [
    {
      title: t('domain'),
      key: 'domain',
      render(rowData: Domain) {
        const index = purchasedDomain.value.findIndex(domain => domain.name === rowData.name)
        return h(
          UIPerformanceEllipsis,
          {
            lineClamp: 1,
          },
          {
            default: () =>
              h('div', { class: 'flex items-center justify-between gap-2' }, [
                h(
                  UITextSmMedium,
                  { class: 'text-gray-900' },
                  {
                    default: () => rowData?.name,
                  }
                ),
                index === 0 && !hideMainDomain?.value
                  ? null
                  : h(
                      UIButton,
                      {
                        id: `remove-domain-${rowData.name}-button`,
                        type: 'default',
                        size: 'medium',
                        quaternary: true,
                        circle: true,
                        disabled: false,
                        loading: false,
                        ghost: false,
                        onClick: () => removeDomain(rowData),
                        'aria-label': 'Remove domain',
                      },
                      {
                        default: () => h(Trash01Icon, { class: 'w-5 h-5 text-gray-500' }),
                      }
                    ),
              ]),
          }
        )
      },
    },
    {
      title: t('pricingOption'),
      key: 'price',
      width: '236px',
      render(rowData: PurchasedDomain) {
        const index = purchasedDomain.value.findIndex(domain => domain.name === rowData.name)
        const isMainDomain = index === 0 && !hideMainDomain?.value
        const isLoading = isMainDomain && isLoadingMainDomainPrice.value

        // Show loading state while fetching price
        if (isLoading) {
          return h('div', { class: 'flex items-center justify-center h-10 w-full' }, [
            h('div', {
              class: 'h-5 w-24 bg-gray-200 rounded-xl animate-pulse',
            }),
          ])
        }

        return h(UISelect, {
          id: 'domain-price-select',
          options: getDomainPriceOptions(rowData),
          value: rowData.selectedYear,
          'onUpdate:value': (value: string) => {
            purchasedDomain.value[index].selectedYear = value
          },
        })
      },
    },
  ])

  const checkAvailability = async (domain: string) => {
    try {
      const { data: availabilityResponse } = await DomainService.checkAvailability({
        domain,
        locationId: locationId,
      })

      return availabilityResponse?.data?.can_register ?? false
    } catch (e) {
      console.error(e)
      return false
    }
  }

  const checkAvailabilityWithPricing = async (domain: string) => {
    try {
      const { data: availabilityResponse } = await DomainService.checkAvailability({
        domain,
        locationId: locationId,
        companyId: companyId,
      })

      return availabilityResponse?.data ?? null
    } catch (e) {
      console.error(e)
      return null
    }
  }

  const fetchAndSetMainDomainPrice = async () => {
    if (hideMainDomain?.value || purchasedDomain.value.length === 0) {
      isLoadingMainDomainPrice.value = false
      return
    }

    try {
      const mainDomain = purchasedDomain.value[0]
      const availabilityData = await checkAvailabilityWithPricing(mainDomain.name)

      // discuss with team
      if (!availabilityData || !availabilityData.can_register) {
        // Fallback to suggestion API price if checkAvailability fails
        purchasedDomain.value[0] = {
          ...mainDomain,
          pricing: domainDetails.value.pricing,
        }
        return
      }

      const suggestionPrice = Number(domainDetails.value.pricing?.registration_fee)
      const checkAvailabilityPrice = Number(availabilityData.fees?.registration_fee)

      // Update domain with price from checkAvailability API
      purchasedDomain.value[0] = {
        ...mainDomain,
        pricing: {
          registration_fee: availabilityData.fees?.registration_fee,
          renewal_fee: availabilityData.fees?.renewal_fee,
          currency: availabilityData.fees?.currency,
        },
      }

      // Show banner if price differs from original suggestion
      if (checkAvailabilityPrice && suggestionPrice && suggestionPrice !== checkAvailabilityPrice) {
        showPriceChangeBanner.value = true
      }
    } catch (error) {
      console.error('Something went wrong', error)
    } finally {
      isLoadingMainDomainPrice.value = false
    }
  }

  const checkAgencyStatus = () => {
    const blockInternalAgencies = ['yh2GMR6HyYvr4Ttmm8tY', 'YuTUZlUtrwBtvmgByZDW', 'ktapXmiRvMM4pJHyN3b3']
    if (blockInternalAgencies?.includes(companyId)) {
      const allowLocation = ['Dv2UariJ0rAWw2ngVYDT', '2JXjCAOYLmZ19949rTar', 'auQTALuzlKHo5WyNRzvF']
      if (!allowLocation?.includes(locationId)) {
        isAgencyAllowed.value = false
      }
    }
  }

  const checkAdditionalDomains = async (domainName: string) => {
    isLoadingAdditionalDomains.value = true
    try {
      if (!showPurchaseDomainBtn.value && (user?.type !== 'agency' || user?.role !== 'admin')) {
        return []
      }

      const baseDomain = getDomainWithoutSuffix(domainName)
      const currentTld = getPublicSuffix(domainName)
      const filteredTlds = CHECK_AVAILABLE_TLDS.filter(tld => tld !== currentTld)

      // Create an array of promises for parallel execution
      const domainPromises = filteredTlds.map(tld =>
        DomainService.fetchSuggestion({
          query: `${baseDomain}.${tld}`,
          locationId: locationId,
          limit: 1,
        }).catch(error => {
          console.error(`Error checking availability for ${baseDomain}.${tld}:`, error)
          return null
        })
      )

      // Execute all promises in parallel
      const responses = await Promise.all(domainPromises)

      // Process responses and collect available domains
      const availableDomains: Domain[] = responses
        .filter((response): response is { data: any } => response !== null)
        .map(response => response.data?.data?.result?.check_result)
        .filter(domain => domain?.available === true)
        .slice(0, 3) // Keep only first 3 available domains

      // Transform fees to pricing structure
      const transformedDomains = availableDomains.map(domain => ({
        ...domain,
        pricing: {
          registration_fee: domain.fees?.registration_fee,
          renewal_fee: domain.fees?.renewal_fee,
          currency: domain.fees?.currency,
        },
      }))

      return transformedDomains
    } catch (error) {
      console.error('Error checking additional domains:', error)
      return []
    } finally {
      isLoadingAdditionalDomains.value = false
    }
  }

  const toggleTldSelection = (domain: Domain) => {
    const domainName = domain.name
    const index = selectedAdditionalDomains.value.indexOf(domainName)
    if (index > -1) {
      selectedAdditionalDomains.value.splice(index, 1)
    } else {
      selectedAdditionalDomains.value.push(domainName)
    }
  }

  const addAdditionalTld = async () => {
    const selectedDomains = availableAdditionalDomains.value.filter(domain => selectedAdditionalDomains.value.includes(domain.name))

    if (selectedDomains.length === 0) return

    isLoadingAdditionalTldPrices.value = true

    try {
      // Make parallel checkAvailability calls for all selected domains
      const priceCheckResults = await Promise.all(selectedDomains.map(domain => checkAvailabilityWithPricing(domain.name)))

      selectedDomains.forEach((domain, index) => {
        const availabilityData = priceCheckResults[index]
        let pricing = {
          registration_fee: domain.fees?.registration_fee,
          renewal_fee: domain.fees?.renewal_fee,
          currency: domain.fees?.currency,
        }

        // If checkAvailability returned valid data, compare prices
        if (availabilityData && availabilityData.can_register) {
          const suggestionPrice = Number(domain.fees?.registration_fee)
          const checkAvailabilityPrice = Number(availabilityData.fees?.registration_fee)

          // If price differs, use checkAvailability price and show banner
          if (checkAvailabilityPrice && suggestionPrice !== checkAvailabilityPrice) {
            showPriceChangeBanner.value = true
            pricing = {
              registration_fee: availabilityData.fees?.registration_fee,
              renewal_fee: availabilityData.fees?.renewal_fee,
              currency: availabilityData.fees?.currency,
            }
          }
        }

        purchasedDomain.value.push({
          ...domain,
          selectedYear: '1',
          pricing,
        })
      })

      availableAdditionalDomains.value = availableAdditionalDomains.value.filter(
        domain => !selectedAdditionalDomains.value.includes(domain.name)
      )
      selectedAdditionalDomains.value = []
    } catch (error) {
      console.error('Error verifying additional TLD prices:', error)
      // Fall back to original behavior - add domains with suggestion API prices
      selectedDomains.forEach(domain => {
        purchasedDomain.value.push({
          ...domain,
          selectedYear: '1',
          pricing: {
            registration_fee: domain.fees?.registration_fee,
            renewal_fee: domain.fees?.renewal_fee,
            currency: domain.fees?.currency,
          },
        })
      })

      availableAdditionalDomains.value = availableAdditionalDomains.value.filter(
        domain => !selectedAdditionalDomains.value.includes(domain.name)
      )
      selectedAdditionalDomains.value = []
    } finally {
      isLoadingAdditionalTldPrices.value = false
    }
  }

  const checkAndPurchaseDomains = async (domains: PurchasedDomain[]) => {
    // Check availability for all domains
    const availabilityResults = await Promise.allSettled(domains.map(domain => checkAvailability(domain.name)))

    // Filter out unavailable domains
    const availableDomains = domains.filter((domain, index) => {
      const result = availabilityResults[index]
      const isAvailable = result.status === 'fulfilled' && result.value

      if (!isAvailable) {
        return false
      }

      return isAvailable
    })

    if (availableDomains.length === 0) return []

    // Purchase all available domains
    try {
      const result = await DomainService.buyDomain({
        domains: availableDomains.map(domain => ({
          name: domain.name,
          years: Number(domain.selectedYear),
        })),
        locationId: locationId,
        companyId: companyId,
        meta: {
          referringDomain: domainDetails.value.name,
          purchasedVia: hideMainDomain?.value ? TLD_PURCHASED_VIA.DOMAIN_HUB_DETAILS : TLD_PURCHASED_VIA.PURCHASE_FLOW,
          suggestionsCount: suggestedDomains.value.length,
          sourceApp,
        },
      })

      // Process batch results
      const batchResults = result?.data?.domains || []

      batchResults.forEach((domainResult: any, index: number) => {
        const domainName = availableDomains[index].name
        if (domainResult.success) {
          sendNotification?.({
            type: 'success',
            title: domainName,
            description: t('domainPurchaseSuccessMessage'),
          })
        } else {
          const errorMsg = {
            title: domainName,
            description: domainResult.message || t('domainPurchaseErrorMessage'),
          }
          sendNotification?.({ type: 'error', ...errorMsg })
          onPurchaseError?.(errorMsg)
        }
      })

      // Return successfully purchased domains
      return availableDomains.filter((domain, index) => batchResults[index]?.success)
    } catch (error) {
      // If the entire batch request fails, show error for all domains
      availableDomains.forEach(domain => {
        const errorMsg = {
          title: domain.name,
          description: error?.response?.data?.message || t('domainPurchaseErrorMessage'),
        }
        sendNotification?.({ type: 'error', ...errorMsg })
        onPurchaseError?.(errorMsg)
      })
      return []
    }
  }

  const buyDomain = async () => {
    try {
      // Internal Blocking
      if (process.env.mode === 'development' || process.env.mode === 'interop' || process.env.mode === 'staging') {
        const errorMsg = { title: 'Domain purchase is disabled in staging' }
        sendNotification?.({ type: 'error', ...errorMsg })
        onPurchaseError?.(errorMsg)
        onClose()
        return
      }

      // Agency Blocking
      if (!isAgencyAllowed.value) {
        const errorMsg = { title: 'Domain purchase is disabled for this agency' }
        sendNotification?.({ type: 'error', ...errorMsg })
        onPurchaseError?.(errorMsg)
        onClose()
        return
      }

      loading.value = true

      const successfulPurchases = await checkAndPurchaseDomains(purchasedDomain.value)
      if (successfulPurchases.length > 0) {
        const purchasedDomainNames = successfulPurchases.map(d => d.name)
        // Emit success to parent (for popup mode) - parent will show notification
        // For native mode, onPurchaseSuccess is not provided, notification is shown via sendNotification in checkAndPurchaseDomains
        onPurchaseSuccess?.(purchasedDomainNames)
        onShowHome()
      }
    } catch (error) {
      const errorMsg = {
        title: error?.response?.data?.message ?? t('domainPurchaseErrorMessage'),
      }
      sendNotification?.({ type: 'error', ...errorMsg })
      onPurchaseError?.(errorMsg)
    } finally {
      loading.value = false
    }
  }

  const reset = () => {
    loading.value = false
    isTermsAndConditionChecked.value = false
    purchasedDomain.value = []
    availableAdditionalDomains.value = []
    selectedAdditionalDomains.value = []
    suggestedDomains.value = []
    isLoadingAdditionalDomains.value = true
    showPriceChangeBanner.value = false
    isLoadingMainDomainPrice.value = false
    isLoadingAdditionalTldPrices.value = false
  }

  // Fetch only additional TLDs data (used for callout banner before modal opens)
  const fetchAdditionalTldsOnly = async () => {
    const additionalDomains = await checkAdditionalDomains(domainDetails.value.name)
    availableAdditionalDomains.value = additionalDomains
    suggestedDomains.value = additionalDomains

    // Emit simplified TLD data
    if (onAdditionalTlds) {
      const tlds = additionalDomains.map(domain => getPublicSuffix(domain.name))
      const totalPrice = additionalDomains.reduce((acc, domain) => acc + Number(domain.pricing?.registration_fee), 0)
      onAdditionalTlds({ tlds, totalPrice })
    }

    // Initially select all additional domains
    selectedAdditionalDomains.value = additionalDomains.map(domain => domain.name)
  }

  const initialize = async () => {
    // Reset state before initializing
    reset()

    // Start loading state for main domain price
    isLoadingMainDomainPrice.value = true

    // Add main domain with empty pricing initially (will be populated after checkAvailability)
    if (!hideMainDomain?.value) {
      purchasedDomain.value = [
        {
          ...domainDetails.value,
          selectedYear: getPublicSuffix(domainDetails.value.name) === 'ai' ? '2' : '1',
          pricing: {
            registration_fee: '',
            renewal_fee: '',
            currency: '',
          },
        },
      ]
    }

    // Fetch price from checkAvailability API and update the main domain
    await fetchAndSetMainDomainPrice()

    // Fetch additional TLDs (reuses the same logic)
    await fetchAdditionalTldsOnly()

    checkAgencyStatus()
  }

  return {
    // State
    loading,
    isTermsAndConditionChecked,
    purchasedDomain,
    availableAdditionalDomains,
    selectedAdditionalDomains,
    isLoadingAdditionalDomains,
    showPriceChangeBanner,
    isLoadingMainDomainPrice,
    isLoadingAdditionalTldPrices,

    // Computed
    aditionalTldSumPrice,
    totalPurchasePrice,
    termsAndConditionLabel,
    isPayButtonDisabled,
    columnsHeading,

    // Methods
    removeDomain,
    toggleTldSelection,
    addAdditionalTld,
    buyDomain,
    initialize,
    reset,
    getDomainPriceOptions,
    fetchAdditionalTldsOnly,

    // Utilities
    getDomainWithoutSuffix,
    getPublicSuffix,
  }
}
