<script setup lang="ts">
  import { useUtils } from '@/composition/useUtils'
  import { useVueI18n } from '@/plugin/vue-i18n'
  import { Domain } from '@/service/FunnelDomainService'
  import { ConnectedProduct, DOMAIN_HUB_CONNECTED_PRODUCT_TYPE, DomainHub } from '@/types/domain-hub'
  import { AlertTriangleIcon, PlusIcon, SearchLgIcon } from '@gohighlevel/ghl-icons/24/outline'
  import { UIButton, UIInput, UIPagination, UITextLgMedium, UITextSmMedium } from '@gohighlevel/ghl-ui'
  import { computed, inject, onBeforeMount, onMounted, ref } from 'vue'
  import FunnelDomainApp from '../DomainProducts/FunnelDomainApp.vue'
  import DomainHubConnectedProductEmptyState from './DomainHubConnectedProductEmptyState.vue'
  import DomainHubConnectedProductTable from './DomainHubConnectedProductTable.vue'
  import DomainHubProductConfigPopup from './DomainHubProductConfigPopup.vue'

  const emit = defineEmits<{
    (event: 'onShowConnectDomain'): void
    (event: 'refreshDomainHub'): void
    (event: 'onLinkDomainToFunnel', domain: Domain): void
  }>()

  const props = defineProps<{
    domainDetails: DomainHub
    isLoading: boolean
  }>()

  const page = ref(1)
  const limit = ref(5)
  // eslint-disable-next-line @platform-ui/eslint-custom-rules/no-untranslated-template-properties
  const selectedTab = ref('all')
  const searchDomain = ref('')
  const emitter = inject<any>('emitter')
  const showPopup = ref(false)
  const productConfig = ref<ConnectedProduct | null>(null)
  const { domainActionRequired } = useUtils()
  const refreshSelectedFunnelDomain = ref('')
  const t = useVueI18n()

  const onChangeTab = (tabName: string) => {
    selectedTab.value = tabName
    page.value = 1
  }

  const productTabs = computed(() => {
    const data =
      props.domainDetails?.connectedProducts?.reduce(
        (acc, cur) => {
          const keys = Object.keys(cur.connectedProductDetails)
          acc.push(...keys)
          return acc
        },
        props.domainDetails?.connectedProducts?.length > 0 ? ['all'] : []
      ) ?? []

    const uniqueProducts = Array.from(new Set(data))
    const tabs = uniqueProducts.map(product => {
      let products = props.domainDetails?.connectedProducts ?? []
      if (product !== 'all') {
        products = products.filter(item => item.connectedProductDetails[product])
      }
      const isActionRequired = products.some(item => !item.isMigrated || domainActionRequired(item))
      return {
        label: t(product),
        name: product,
        isActionRequired,
      }
    })
    return tabs
  })

  const wwwRedirectData = computed(() => {
    const products = props.domainDetails?.connectedProducts ?? []

    const seenDomains = new Set<string>()
    const allConnectedDomains: string[] = []
    const redirectedDomains: string[] = []
    const domainsAddedToSites: string[] = []
    const sitesProductDomainIds: Record<string, string> = {}

    for (const product of products) {
      // Collect unique domains
      if (!seenDomains.has(product.domain)) {
        seenDomains.add(product.domain)
        allConnectedDomains.push(product.domain)
      }

      // Collect redirected domains
      if (product.isRedirect) {
        redirectedDomains.push(product.domain)
      }

      // Collect Sites product data
      if (product.product === DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.SITES) {
        domainsAddedToSites.push(product.domain)
        if (product.meta?.connectedProductDomainId) {
          sitesProductDomainIds[product.domain.toLowerCase()] = product.meta.connectedProductDomainId
        }
      }
    }

    return {
      allConnectedDomains,
      redirectedDomains,
      domainsAddedToSites,
      sitesProductDomainIds,
    }
  })

  const structuredData = computed(() => {
    const rootDomain = props.domainDetails?.connectedProducts?.filter(item => item.isRootDomain)
    const subDomains = props.domainDetails?.connectedProducts?.filter(item => !item.isRootDomain)
    let data = [...rootDomain, ...subDomains]
    if (selectedTab.value !== 'all') {
      data = data.filter(item => item.connectedProductDetails[selectedTab.value])
    }

    if (searchDomain.value.length >= 3 || searchDomain.value.length === 0) {
      data = data.filter(item => item.domain.toLowerCase().startsWith(searchDomain.value.toLowerCase()))
    }

    const reducedData = data.reduce((acc, cur) => {
      const existingIndex = acc.findIndex(item => item.domain === cur.domain)
      const isRedirect = data.some(item => item.domain === cur.domain && item.isRedirect)

      // Handle Sites product with redirect only once
      if (isRedirect && cur.product === DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.SITES) {
        const sitesProducts = data.filter(item => item.domain !== cur.domain && item.product === DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.SITES)

        const matchingSitesProduct = sitesProducts.find(
          item =>
            item.meta?.connectedProductDomainId === cur.meta?.connectedProductDomainId &&
            item.product === DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.SITES
        )

        cur.connectedProductDetails = matchingSitesProduct?.connectedProductDetails ?? {}
      }

      if (existingIndex > -1) {
        // Add to existing domain entry
        acc[existingIndex].connectedProducts.push(cur)
      } else {
        // Create new domain entry
        acc.push({
          domain: cur.domain,
          isRootDomain: cur.isRootDomain,
          updatedAt: cur.updatedAt,
          isRedirect,
          isMigrationRequired: !cur.isMigrated,
          connectedProducts: [cur],
        })
      }

      return acc
    }, [])

    const start = (page.value - 1) * limit.value
    const end = start + limit.value
    const paginatedData = reducedData.slice(start, end)

    return {
      data: paginatedData,
      total: Math.ceil(reducedData.length / limit.value),
    }
  })

  const funnelDomainAction = async (payload: { domain: Domain; action: 'xml' | 'delete' | 'edit' }) => {
    const { domain, action } = payload
    switch (action) {
      case 'xml':
        emitter.emit('showAddEditFunnelDomainXmlModal', domain)
        break
      case 'delete':
        emitter.emit('deleteFunnelDomain', domain)
        break
      case 'edit':
        emitter.emit('showAddEditFunnelDomainModal', domain)
        break
    }
  }

  const onShowProductConfig = (product: ConnectedProduct) => {
    productConfig.value = product
    showPopup.value = true
  }

  onMounted(() => {
    emitter.on('funnelDomainUpdated', (domainName: string) => {
      refreshSelectedFunnelDomain.value = domainName
      selectedTab.value = 'all'
      page.value = 1
      emit('refreshDomainHub')
    })
  })

  onBeforeMount(() => {
    emitter.off('funnelDomainUpdated')
  })
</script>

<template>
  <div data-testid="domain-hub-connected-product" role="region" :aria-label="t('domainHub.connectedProduct.regionAriaLabel')">
    <div class="flex justify-between col-span-2 gap-2" data-testid="domain-hub-header" role="banner">
      <UITextLgMedium class="text-gray-900" data-testid="connected-products-title">
        {{ t('connectedProducts') }}
      </UITextLgMedium>
      <div class="flex gap-2" data-testid="domain-hub-actions" v-if="productTabs.length > 0">
        <UIInput
          v-model:modelValue="searchDomain"
          id="search-domain"
          data-testid="search-domain-input"
          type="text"
          :placeholder="t('recordSearchPlaceholder')"
          :clearable="true"
          class="w-[220px]"
        >
          <template #prefix>
            <SearchLgIcon class="w-4 h-4 text-gray-400" />
          </template>
        </UIInput>
        <UIButton @click="$emit('onShowConnectDomain')" id="connect-product" data-testid="connect-product-button" type="primary">
          <PlusIcon class="w-4 h-4 mr-2" />
          {{ t('connect') }}
        </UIButton>
      </div>
    </div>
    <div
      class="flex my-2 w-full overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
      data-testid="product-tabs-container"
      role="tablist"
      :aria-label="t('domainHub.connectedProduct.tablistAriaLabel')"
    >
      <!-- eslint-disable-next-line vuejs-accessibility/interactive-supports-focus -->
      <div
        v-for="(tab, index) in productTabs"
        :key="tab.name + index"
        :data-testid="`product-tab-${tab.name}`"
        class="flex items-center justify-center px-5 transition-all duration-300 rounded-md cursor-pointer h-9"
        :class="{ 'bg-primary-100': selectedTab === tab.name }"
        @click="onChangeTab(tab.name)"
        role="tab"
        :aria-selected="selectedTab === tab.name"
        :aria-controls="`panel-${tab.name}`"
        :tabindex="selectedTab === tab.name ? 0 : -1"
      >
        <UITextSmMedium
          class="flex items-center gap-2 font-semibold transition-all duration-300 whitespace-nowrap"
          :class="{
            'text-primary-700': selectedTab === tab.name,
          }"
        >
          {{ tab.label }}
          <AlertTriangleIcon v-if="tab.isActionRequired" class="w-3 h-3" :class="{ 'stroke-warning-500': selectedTab === tab.name }" />
        </UITextSmMedium>
      </div>
    </div>
  </div>
  <div
    class="flex flex-col gap-4 mt-3"
    data-testid="domain-hub-content"
    role="tabpanel"
    :aria-labelledby="`tab-${selectedTab}`"
    v-if="isLoading || structuredData.data.length > 0"
  >
    <DomainHubConnectedProductTable
      v-for="product in structuredData.data"
      :key="product.domain"
      :domain="product.domain"
      :isRootDomain="product.isRootDomain"
      :connectedProducts="product.connectedProducts"
      :isRedirect="product.isRedirect"
      :isMigrationRequired="product.isMigrationRequired"
      :selectedTab="selectedTab"
      :allConnectedDomains="wwwRedirectData.allConnectedDomains"
      :redirectedDomains="wwwRedirectData.redirectedDomains"
      :domainsAddedToSites="wwwRedirectData.domainsAddedToSites"
      :sitesProductDomainIds="wwwRedirectData.sitesProductDomainIds"
      @on-show-product-config="onShowProductConfig"
      @on-funnel-domain-action="funnelDomainAction"
      @on-link-domain-to-funnel="data => $emit('onLinkDomainToFunnel', data)"
      :is-loading="isLoading"
      v-model:refresh-selected-funnel-domain="refreshSelectedFunnelDomain"
    />
    <div class="flex justify-end" v-if="structuredData.total > 1">
      <UIPagination
        id="connected-product-pagination"
        :page="page"
        @update:page="(newPage: number) => (page = newPage)"
        :page-count="structuredData.total"
      />
    </div>
  </div>
  <DomainHubConnectedProductEmptyState
    v-else-if="structuredData.data.length === 0"
    :emptyStateForSearchDomain="searchDomain.length >= 3"
    @on-show-connect-domain="$emit('onShowConnectDomain')"
  />
  <DomainHubProductConfigPopup
    :show-modal="showPopup"
    :product-config="productConfig"
    :selectedTab="selectedTab"
    @on-close="showPopup = false"
  />
  <FunnelDomainApp />
</template>
