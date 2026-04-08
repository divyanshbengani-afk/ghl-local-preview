import { FunnelLookupServices, REDIRECT_ACTION_TYPE } from '@/service/FunnelLookupService'
import { getDomain, getSubdomain } from 'tldts'
import { computed, ComputedRef, onUnmounted, ref, Ref } from 'vue'

const RETRY_DELAY_MS = 2000

export enum WwwRedirectState {
  IDLE = 'idle',
  LOADING = 'loading',
  SUCCESS = 'success',
  FAILED = 'failed',
}

export function useWwwRedirect(
  domain: string,
  locationId: string,
  allConnectedDomains: Ref<string[]> | ComputedRef<string[]>,
  redirectedDomains: Ref<string[]> | ComputedRef<string[]>,
  domainsAddedToSites: Ref<string[]> | ComputedRef<string[]>,
  isCurrentDomainAddedToSites: Ref<boolean> | ComputedRef<boolean>,
  sitesProductDomainIds: Ref<Record<string, string>> | ComputedRef<Record<string, string>>,
  isCurrentDomainDefault: Ref<boolean> | ComputedRef<boolean>,
  isRootDomainDefault: Ref<boolean> | ComputedRef<boolean>,
  isDataLoaded: Ref<boolean> | ComputedRef<boolean>
) {
  const wwwRedirectState = ref(WwwRedirectState.IDLE)
  const showBanner = ref(true)
  let retryTimeoutId: ReturnType<typeof setTimeout> | null = null

  const domainInfo = computed(() => {
    const isWww = getSubdomain(domain) === 'www'
    return {
      isWww,
      root: isWww ? getDomain(domain) : null,
    }
  })
  const isWwwDomain = computed(() => domainInfo.value.isWww)
  const rootDomain = computed(() => domainInfo.value.root)

  const rootDomainExists = computed(() => {
    const root = domainInfo.value.root
    if (!root) return false
    const searchRoot = root.toLowerCase()
    return allConnectedDomains.value.some(connectedDomain => connectedDomain.toLowerCase() === searchRoot)
  })

  // Check if root domain is already a redirect (e.g., root → www)
  // If so, we shouldn't show banner to avoid redirect loop
  const isRootDomainRedirect = computed(() => {
    const root = domainInfo.value.root
    if (!root) return false
    const searchRoot = root.toLowerCase()
    return redirectedDomains.value.some(redirectedDomain => redirectedDomain.toLowerCase() === searchRoot)
  })

  // Check if root domain is added to Sites product
  const isRootDomainAddedToSites = computed(() => {
    const root = domainInfo.value.root
    if (!root) return false

    const searchRoot = root.toLowerCase()
    return domainsAddedToSites.value.some(d => d.toLowerCase() === searchRoot)
  })

  // Check if both www and root domains are added to Sites product
  const areBothDomainsAddedToSites = computed(() => {
    // Current domain check comes from table's local connectedProducts
    // Root domain check comes from parent's domainsAddedToSites
    return isCurrentDomainAddedToSites.value && isRootDomainAddedToSites.value
  })

  // Get root domain's connectedProductDomainId from the map (for fetching root's funnelDomainDetails)
  const rootDomainProductId = computed(() => {
    const root = domainInfo.value.root
    if (!root) return null
    return sitesProductDomainIds.value[root.toLowerCase()] ?? null
  })

  // Check if both www and root are default domains
  const areBothDefaultDomains = computed(() => {
    return isCurrentDomainDefault.value && isRootDomainDefault.value
  })

  const shouldShowBanner = computed(() => {
    return (
      isDataLoaded.value && // Don't show banner until data is loaded to prevent flickering
      showBanner.value &&
      wwwRedirectState.value === WwwRedirectState.IDLE &&
      rootDomainExists.value &&
      !isRootDomainRedirect.value &&
      areBothDomainsAddedToSites.value &&
      areBothDefaultDomains.value
    )
  })
  /**
  
  Set up the redirect using values from the domainInfo computed
  */
  const setupRedirect = async () => {
    const target = domainInfo.value.root
    if (!target) return
    wwwRedirectState.value = WwwRedirectState.LOADING
    showBanner.value = false

    try {
      await FunnelLookupServices.createRedirect({
        locationId,
        domain,
        path: '*',
        target,
        action: REDIRECT_ACTION_TYPE.ALL,
        type: 'redirect',
      })
      wwwRedirectState.value = WwwRedirectState.SUCCESS
    } catch (error) {
      console.error('Failed to create www redirect:', error)
      wwwRedirectState.value = WwwRedirectState.FAILED

      // Auto-reset on failure to allow user to retry
      retryTimeoutId = setTimeout(() => {
        wwwRedirectState.value = WwwRedirectState.IDLE
        showBanner.value = true
        retryTimeoutId = null
      }, RETRY_DELAY_MS)
    }
  }

  const dismissBanner = () => {
    showBanner.value = false
  }

  // Cleanup timeout on component unmount to prevent memory leaks
  onUnmounted(() => {
    if (retryTimeoutId) {
      clearTimeout(retryTimeoutId)
      retryTimeoutId = null
    }
  })

  return {
    wwwRedirectState,
    isWwwDomain,
    rootDomain,
    rootDomainExists,
    rootDomainProductId,
    shouldShowBanner,
    setupRedirect,
    dismissBanner,
  }
}
