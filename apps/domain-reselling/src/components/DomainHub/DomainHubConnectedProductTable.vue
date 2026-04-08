<script setup lang="ts">
  import { useUtils } from '@/composition/useUtils'
  import { useWwwRedirect, WwwRedirectState } from '@/composition/useWwwRedirect'
  import { PRODUCT_ROUTES } from '@/helper/const'
  import { useVueI18n } from '@/plugin/vue-i18n'
  import { Domain, FunnelDomainServices } from '@/service/FunnelDomainService'
  import { DOMAIN_CONNECT_PRODUCT_TYPES } from '@/types/domain'
  import { ConnectedProduct, DOMAIN_HUB_CONNECTED_PRODUCT_TYPE } from '@/types/domain-hub'
  import {
    AlertTriangleIcon,
    ArrowRightIcon,
    CheckIcon,
    Code01Icon,
    Edit02Icon,
    InfoCircleIcon,
    Settings01Icon,
    Trash01Icon,
  } from '@gohighlevel/ghl-icons/24/outline'
  import {
    renderIcon,
    UIActionDropdown,
    UIAlert,
    UIButton,
    UITable,
    UITag,
    UITextLgMedium,
    UITextSmMedium,
    UITooltip,
  } from '@gohighlevel/ghl-ui'
  import { computed, h, inject, ref, toRef, watch } from 'vue'
  import WwwRedirectBanner from './WwwRedirectBanner.vue'
  import WwwRedirectStatus from './WwwRedirectStatus.vue'

  type RouteConfig = {
    name?: string
    path?: string
    query?: { domain: string }
    isMigrationRequired?: boolean
    params?: { wpId?: string; component: string }
  }

  const emit = defineEmits<{
    (
      event: 'onFunnelDomainAction',
      payload: {
        action: 'edit' | 'delete' | 'xml'
        domain: Domain
      }
    ): void
    (event: 'onShowProductConfig', payload: ConnectedProduct): void
    (event: 'onLinkDomainToFunnel', payload: Domain): void
    (event: 'update:refreshSelectedFunnelDomain', payload: string): void
  }>()

  const props = defineProps<{
    domain: string
    isRootDomain: boolean
    isRedirect: boolean
    connectedProducts: ConnectedProduct[]
    isMigrationRequired: boolean
    selectedTab: string
    isLoading: boolean
    refreshSelectedFunnelDomain: string
    allConnectedDomains: string[]
    redirectedDomains: string[]
    domainsAddedToSites: string[]
    sitesProductDomainIds: Record<string, string>
  }>()

  const t = useVueI18n()
  const router = inject<any>('router')
  const emitter = inject<any>('emitter')
  const route = inject<any>('route')
  const locationId = route?.params?.location_id
  const funnelDomainDetails = ref<Domain>(null)
  const originalDomainDetails = ref<Domain>(null)
  const rootDomainFunnelDetails = ref<Domain>(null)
  const { domainActionRequired } = useUtils()

  // Use toRef for props that need to be passed as Ref to composables
  const allConnectedDomainsRef = toRef(props, 'allConnectedDomains')
  const redirectedDomainsRef = toRef(props, 'redirectedDomains')
  const domainsAddedToSitesRef = toRef(props, 'domainsAddedToSites')
  const sitesProductDomainIdsRef = toRef(props, 'sitesProductDomainIds')

  const isDataLoadedRef = computed(() => !props.isLoading)

  // Check if current domain is added to Sites
  const isCurrentDomainAddedToSites = computed(() =>
    props.connectedProducts.some(p => p.product === DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.SITES)
  )

  // Check if current domain is default domain
  const isCurrentDomainDefault = computed(() => funnelDomainDetails.value?.defaultDomain ?? false)

  // Check if root domain is default domain
  const isRootDomainDefault = computed(() => rootDomainFunnelDetails.value?.defaultDomain ?? false)

  const { wwwRedirectState, isWwwDomain, rootDomain, rootDomainProductId, shouldShowBanner, setupRedirect, dismissBanner } = useWwwRedirect(
    props.domain,
    locationId,
    allConnectedDomainsRef,
    redirectedDomainsRef,
    domainsAddedToSitesRef,
    isCurrentDomainAddedToSites,
    sitesProductDomainIdsRef,
    isCurrentDomainDefault,
    isRootDomainDefault,
    isDataLoadedRef
  )

  // Should show the www redirect banner (also check isRedirect prop)
  const shouldShowWwwRedirectBanner = computed(() => {
    return shouldShowBanner.value && !props.isRedirect
  })

  // Handle setting up the www redirect
  const handleSetWwwRedirect = async () => {
    await setupRedirect()
    // Emit event to refresh the domain data on success
    if (wwwRedirectState.value === WwwRedirectState.SUCCESS) {
      emit('update:refreshSelectedFunnelDomain', props.domain)
    }
  }

  const tagActionButtonHandler = (rowData: ConnectedProduct) => {
    //if action required is "Connect" open onLinkDomainToFunnel
    //else if action required is "Set Default Page" or "Set Default 404 Page" open add/edit modal
    //else open in new tab
    if (rowData.product === DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.SITES) {
      if (Object.keys(rowData.connectedProductDetails).length === 0) {
        emit('onLinkDomainToFunnel', funnelDomainDetails.value)
      } else if (
        !props.isRedirect &&
        funnelDomainDetails.value?.defaultDomain &&
        (!funnelDomainDetails.value?.defaultPage || !funnelDomainDetails.value?.errorPage)
      ) {
        emitter.emit('showAddEditFunnelDomainModal', funnelDomainDetails.value)
      }
    } else {
      openInNewTab(rowData)
    }
  }

  watch(
    () => props.refreshSelectedFunnelDomain,
    val => {
      if (val) {
        fetchFunnelDomainDetails()
        emit('update:refreshSelectedFunnelDomain', '')
      }
    }
  )

  const renderTag = (type: 'success' | 'warning', text: string, rowData: ConnectedProduct) => {
    if (type === 'warning') {
      // Don't show AlertTriangleIcon for setDefaultPage or setDefault404
      const isPageSettingWarning = text === t('setDefaultPage') || text === t('setDefault404')

      return isPageSettingWarning
        ? h('div', { class: 'flex items-center gap-1' }, [
            h(Edit02Icon, { class: 'w-5 h-5 stroke-primary-600' }),
            h(
              UIButton,
              {
                id: 'action-required-button',
                size: 'small',
                disabled: false,
                loading: false,
                ghost: false,
                quaternary: true,
                circle: false,
                text: true,
                onClick: () => tagActionButtonHandler(rowData),
              },
              {
                default: () =>
                  h(
                    UITextSmMedium,
                    { class: 'text-primary-700 font-medium' },
                    {
                      default: () => text,
                    }
                  ),
              }
            ),
          ])
        : h('div', { class: 'flex items-center gap-1' }, [
            h(AlertTriangleIcon, { class: 'w-5 h-5 stroke-warning-600' }),
            h(
              UIButton,
              {
                id: 'action-required-button',
                size: 'small',
                disabled: false,
                loading: false,
                ghost: false,
                quaternary: true,
                circle: false,
                text: true,
                onClick: () => tagActionButtonHandler(rowData),
              },
              {
                default: () =>
                  h(
                    UITextSmMedium,
                    { class: 'text-primary-700 font-medium' },
                    {
                      default: () => text,
                    }
                  ),
              }
            ),
          ])
    }

    return h(
      UITag,
      { type },
      {
        icon: () =>
          h(CheckIcon, {
            class: 'w-4 h-4',
          }),
        default: () => text,
      }
    )
  }

  const renderActionRequiredCell = (rowData: ConnectedProduct, keys: string[]) => {
    const { product } = rowData
    const tooltipText =
      props.isRedirect && product === DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.SITES
        ? t('domainRedirectTooltip', { domain: rowData.meta.targetDomain })
        : t('connectedProductActionRequired')

    const tooltip = h(UITooltip, null, {
      trigger: () => h(InfoCircleIcon, { class: 'w-4 h-4' }),
      default: () => tooltipText,
    })

    return h(
      UITextSmMedium,
      { class: 'flex items-center gap-1' },
      {
        default: () => [
          h('span', null, {
            default: () => (product === DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.SITES ? t('funnelNotConnectedState') : t(keys?.[0] ?? '')),
          }),
          tooltip,
        ],
      }
    )
  }

  const renderConnectedProductDetails = (rowData: ConnectedProduct, keys: string[]) =>
    h(
      'div',
      {
        class: 'flex gap-3 cursor-pointer',
        onClick: () => openPopUp(rowData),
      },
      keys.map(key =>
        h(
          UITextSmMedium,
          { class: 'text-primary-700' },
          {
            default: () => (rowData.product === 'SITES' ? `${rowData.connectedProductDetails[key]} ${t(key)}` : `${t(key)}`),
          }
        )
      )
    )

  const getWarningText = (product: string) =>
    ({
      [DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.EMAIL_ISV]: t('verificationPending'),
      [DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.WORDPRESS]: t('verificationPending'),
    })[product]

  const getRouteConfig = (rowData: ConnectedProduct) => {
    const { product, domain, meta } = rowData
    const name = PRODUCT_ROUTES[product]

    const routeConfig: Record<string, RouteConfig> = {
      [DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.BRANDED_DOMAIN]: { name },
      [DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.EMAIL_ISV]: {
        name,
        query: { domain },
      },
      [DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.WORDPRESS]: {
        name,
        params: { wpId: meta?.wpId as string, component: 'info' },
      },
      [DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.CLIENT_PORTAL]: { name },
      [DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.VIBE]: {
        path: `/v2/location/${locationId}/vibe/projects/${meta?.projectId}`,
      },
    }

    return routeConfig[product]
  }

  const openInNewTab = (rowData: ConnectedProduct) => {
    const route = getRouteConfig(rowData)
    if (route) {
      const resolvedRoute = router.resolve(route)
      window.open(resolvedRoute.href, '_blank')
    }
  }

  const isSetDefault_errorPage = computed(() => {
    return (
      !props.isRedirect &&
      funnelDomainDetails.value?.defaultDomain &&
      (!funnelDomainDetails.value?.defaultPage || !funnelDomainDetails.value?.errorPage)
    )
  })

  const columns = [
    {
      key: 'connectedProductDetails',
      title: t('productConnected'),
      width: '60%',
      render(rowData: ConnectedProduct) {
        const connectedProductDetails =
          props.selectedTab !== 'all'
            ? {
                [props.selectedTab]: rowData.connectedProductDetails[props.selectedTab],
              }
            : rowData.connectedProductDetails
        const isActionRequired = domainActionRequired({
          ...rowData,
          connectedProductDetails,
        })
        const keys = Object.keys(connectedProductDetails)
        return isActionRequired ? renderActionRequiredCell(rowData, keys) : renderConnectedProductDetails(rowData, keys)
      },
    },
    {
      key: 'actionRequired',
      title: t('actionRequired'),
      render(rowData: ConnectedProduct) {
        const actionRequired = domainActionRequired(rowData, funnelDomainDetails.value)
        if (actionRequired && rowData.isRedirect && rowData.product === DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.SITES) {
          return h(
            UITextSmMedium,
            { class: 'font-medium' },
            {
              default: () => t('none'),
            }
          )
        }
        if (
          actionRequired &&
          rowData.product === DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.SITES &&
          Object.keys(rowData.connectedProductDetails).length === 0
        ) {
          return renderTag('warning', t('connect'), rowData)
        }
        if (actionRequired && rowData.product === DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.SITES && isSetDefault_errorPage) {
          return renderTag('warning', !funnelDomainDetails.value?.defaultPage ? t('setDefaultPage') : t('setDefault404'), rowData)
        }

        if (!actionRequired) {
          return renderTag('success', t('allSet'), rowData)
        }
        const warningText = getWarningText(rowData.product)
        return warningText ? renderTag('warning', warningText, rowData) : renderTag('success', t('allSet'), rowData)
      },
    },
    {
      key: 'action',
      title: '',
      width: '10%',
      render(rowData: ConnectedProduct) {
        const isSites = rowData.product === DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.SITES
        const defaultOptions = isSites
          ? [
              ...(!props.isRedirect && funnelDomainDetails.value?.defaultDomain
                ? [
                    {
                      label: t('xmlSitemap'),
                      key: 'xml-sitemap',
                      icon: renderIcon(Code01Icon),
                    },
                    {
                      label: t('edit'),
                      key: 'edit',
                      icon: renderIcon(Edit02Icon),
                    },
                  ]
                : []),
              {
                label: t('delete'),
                key: 'delete',
                icon: renderIcon(Trash01Icon),
              },
            ]
          : [
              {
                label: t('configure'),
                key: 'configure',
                icon: renderIcon(Settings01Icon),
              },
            ]

        return h(UIActionDropdown, {
          options: defaultOptions,
          onSelect: (val: string) => {
            if (val === 'configure') {
              const route = getRouteConfig(rowData)
              if (route) {
                const resolvedRoute = router.resolve(route)
                window.open(resolvedRoute.href, '_blank')
              }
              return
            }

            const actionMap = {
              edit: 'edit',
              delete: 'delete',
              'xml-sitemap': 'xml',
            }

            const action = actionMap[val]
            if (action) {
              emit('onFunnelDomainAction', {
                action,
                domain: props.isRedirect ? originalDomainDetails.value : funnelDomainDetails.value,
              })
            }
          },
          id: 'domain-hub-connected-product-table-drop',
        })
      },
    },
  ]

  const migrateDomain = () => {
    const product = props.connectedProducts.find(
      data => data.product === DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.SITES || data.product === DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.CLIENT_PORTAL
    )

    if (product) {
      emitter.emit('domain-connect-show', {
        team:
          product.product === DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.SITES
            ? DOMAIN_CONNECT_PRODUCT_TYPES.FUNNELWEBSITE
            : DOMAIN_CONNECT_PRODUCT_TYPES.CLIENTPORTAL,
        prefillDomain: props.domain,
        migrateDomain: true,
      })
    }
  }

  const openPopUp = (rowData: ConnectedProduct) => {
    emit('onShowProductConfig', rowData)
  }

  const funnelDomainId = computed(() => {
    return props.connectedProducts.find(data => data.product === DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.SITES)?.meta?.connectedProductDomainId
  })

  const originalDomainId = computed(() => {
    return props.connectedProducts.find(data => data.product === DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.SITES)?.meta
      ?.originalConnectedProductDomainId
  })

  const fetchFunnelDomainDetails = async () => {
    if (funnelDomainId.value) {
      try {
        const { data } = await FunnelDomainServices.getDomainById({
          id: funnelDomainId.value,
          locationId,
        })
        funnelDomainDetails.value = data?.data
      } catch (e) {
        console.error(e)
      }
    }
  }

  const fetchOriginalDomainDetails = async () => {
    if (originalDomainId.value) {
      try {
        const { data } = await FunnelDomainServices.getDomainById({
          id: originalDomainId.value,
          locationId,
        })
        originalDomainDetails.value = data?.data
      } catch (e) {
        console.error(e)
      }
    }
  }

  // Fetch root domain's funnelDomainDetails for www redirect banner check
  const fetchRootDomainFunnelDetails = async () => {
    if (rootDomainProductId.value) {
      try {
        const { data } = await FunnelDomainServices.getDomainById({
          id: rootDomainProductId.value,
          locationId,
        })
        rootDomainFunnelDetails.value = data?.data
      } catch (e) {
        console.error(e)
      }
    }
  }

  watch(
    funnelDomainId,
    val => {
      if (val) {
        fetchFunnelDomainDetails()
      }
    },
    {
      immediate: true,
    }
  )

  watch(
    originalDomainId,
    val => {
      if (val) {
        fetchOriginalDomainDetails()
      }
    },
    {
      immediate: true,
    }
  )

  // Fetch root domain details when rootDomainProductId is available (for www redirect check)
  watch(
    rootDomainProductId,
    val => {
      if (val) {
        fetchRootDomainFunnelDetails()
      }
    },
    {
      immediate: true,
    }
  )
</script>
<template>
  <UITable
    id="connected-product-table"
    data-testid="connected-product-table"
    :columns="columns"
    :data="connectedProducts"
    :enableTextSearch="false"
    :hide-footer="true"
    :loading="isLoading"
    role="grid"
    :aria-label="t('domainHub.connectedProduct.tableAriaLabel')"
  >
    <template #filter-left>
      <UITextLgMedium class="text-gray-900 flex items-center gap-2">
        {{ domain }}
        <!-- WWW Redirect Status (loading/success/failed) -->
        <WwwRedirectStatus v-if="isWwwDomain" :state="wwwRedirectState" :isRedirectFromProp="isRedirect" />
        <!-- Show Redirected tag for non-www domains -->
        <UITag v-else-if="isRedirect" id="is-redirect" size="small" type="default">
          {{ t('redirected') }}
        </UITag>
      </UITextLgMedium>
    </template>
    <!-- WWW Redirect Banner & Migration Banner -->
    <template #breadcrumb v-if="shouldShowWwwRedirectBanner || isMigrationRequired">
      <!-- WWW Redirect Banner -->
      <WwwRedirectBanner
        v-if="shouldShowWwwRedirectBanner"
        :sourceDomain="domain"
        :targetDomain="rootDomain"
        @onSetRedirect="handleSetWwwRedirect"
        @onDismiss="dismissBanner"
      />
      <!-- Migration Required Banner -->
      <div class="py-2" v-if="isMigrationRequired">
        <UIAlert id="migration-required-notice" type="warning" :closable="false">
          <template #title>
            <div class="flex items-center justify-between gap-2">
              <UITextSmMedium>{{ t('migrationRequiredWarning') }}</UITextSmMedium>
              <UIButton
                @click="migrateDomain"
                id="fix-now"
                size="small"
                :disabled="false"
                :loading="false"
                :ghost="false"
                :quaternary="true"
                :circle="true"
                :text="true"
              >
                <UITextSmMedium class="text-warning-700 flex items-center gap-1">
                  {{ t('fixNow') }}
                  <ArrowRightIcon class="w-4 h-4 stroke-warning-700" />
                </UITextSmMedium>
              </UIButton>
            </div>
          </template>
        </UIAlert>
      </div>
    </template>
  </UITable>
</template>
