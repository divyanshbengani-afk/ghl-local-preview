<script lang="ts" setup>
import {
  UIAlert,
  UISpin,
  UITab,
  UITabs,
  UITextSmMedium,
} from '@gohighlevel/ghl-ui'
import {
  computed,
  inject,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

import FunnelSales from '@/components/common/FunnelSales.vue'
import FunnelSettings from '@/components/common/FunnelSettings.vue'
import FunnelStats from '@/components/common/FunnelStats.vue'
import FunnelProductList from '@/components/funnels_websites/FunnelProductList.vue'
import FunnelProductSelect from '@/components/funnels_websites/FunnelProductSelect.vue'
import FunnelStepProductCreate from '@/components/funnels_websites/FunnelStepProductCreate.vue'
import FunnelSteps from '@/components/funnels_websites/FunnelSteps.vue'
import FunnelWebsiteDetailPageHeader from '@/components/funnels_websites/FunnelWebsiteDetailPageHeader.vue'
import { useFunnelPagesHelper } from '@/composition/useFunnelPagesHelper'
import {
  getFunnelWebsiteListingRoute,
  getFunnelWebsiteRoute,
} from '@/helper/const'
import { useVueI18n } from '@/plugin/vue-i18n'
import {
  Funnel,
  FunnelServices,
  RedirectResponse,
} from '@/service/FunnelService'
import { LocationServices } from '@/service/LocationService'
import { FUNNEL_TYPE, RouteLink } from '@/types/Funnel'
import { unwrapValue } from '@platform-ui/vue-compat-utils'
import { useRoute, useRouter } from 'vue-router'
import FunnelEvents from '../events/FunnelEvents.vue'
import FunnelSecurity from './FunnelSecurity.vue'
const t = useVueI18n()
const store = inject<any>('store')
const router = useRouter()
const route = useRoute()
const emitter = inject<any>('emitter')
const updatedRoute = ref(route)
const updatedStore = ref(store)

const { getFunnelDomain, getRouteLinks, getValidUrl } = useFunnelPagesHelper()

const fetchingFunnelDetails = ref(true)
const funnel = ref<Funnel>()
const funnelId = ref(unwrapValue(router.currentRoute)?.params?.funnel_id)
const funnelDomain = ref('')
const locationConnectMode = ref<undefined | boolean>()
const activeRouteTab = ref('')
const stringifiedEditorActiveViewers = ref(
  JSON.stringify(updatedStore.value?.state?.funnel?.editorActiveViewers)
)
const firstFetch = ref(true)
const regexRedirectExists = ref<RedirectResponse>()

let locationId = store.state.locations.currentLocation.id

onMounted(async () => {
  await fetchFunnel()
  let location = await store.dispatch('locations/getById', locationId)

  if (!location) {
    const {
      data: { location: locationResponse },
    } = await LocationServices.getById(locationId)
    location = locationResponse
  }

  locationConnectMode.value = location.stripeConnectMode === 'live'
})

const funnelLink = computed((): string => {
  if (!funnelDomain.value) {
    return `${window.location.origin}${funnel.value?.url}`
  }
  const url = getFunnelURL.value
  return getValidUrl(encodeURIComponent(url))
})

const getFunnelURL = computed((): string => {
  const step = funnel.value?.steps && funnel.value?.steps[0]
  if (step && step.split) {
    return `${funnelDomain.value}/s${funnel.value?.url}`
  }
  return `${funnelDomain.value}${funnel.value?.url}`
})

const funnelIsWebsite = computed((): boolean => {
  return (
    funnel.value?.type === FUNNEL_TYPE.WEBSITE ||
    funnel.value?.type === FUNNEL_TYPE.WEBINAR
  )
})

const listingPageRouteName = computed((): string => {
  let routeName = getFunnelWebsiteListingRoute(funnel.value)
  if (isV2SideBarEnabled.value) {
    routeName = getFunnelWebsiteRoute(funnel.value)
  }
  return routeName
})
const isV2SideBarEnabled = computed((): boolean => {
  return getSideBarVersion.value == 'v2'
})

const getSideBarVersion = computed((): string => {
  return store.getters['sidebarv2/getVersion']
})

const routeLinks = computed((): RouteLink[] => {
  return getRouteLinks(funnel.value, isV2SideBarEnabled)
})

const fetchFunnel = async () => {
  try {
    fetchingFunnelDetails.value = true

    const {
      data: { data },
    } = await FunnelServices.fetchFunnelById(funnelId.value)

    fetchingFunnelDetails.value = false

    if (!data) {
      let pageName = !updatedRoute.value?.params.step_id
        ? getFunnelWebsiteListingRoute(funnel.value)
        : 'all_funnels'
      if (isV2SideBarEnabled.value) {
        if (!updatedRoute.value?.params.step_id) {
          pageName = getFunnelWebsiteRoute(funnel.value)
        } else {
          pageName = 'funnels-page-v2'
        }
      }

      router.push({
        name: pageName,
        params: { location_id: locationId },
      })
      return
    }

    funnel.value = data
    try {
      if (funnel.value?.domainId) {
        const { data: regexRedirects } = await FunnelServices.getRegexRedirects(
          {
            domainId: funnel.value.domainId,
            locationId: locationId,
          }
        )
        regexRedirectExists.value = regexRedirects?.[0]
      }
    } catch (error) {
      console.error(error)
    }

    if (firstFetch.value) {
      loadStep()
      firstFetch.value = false

      // Set current tab
      let currentTab = updatedRoute.value.path.split('/').pop()
      currentTab = routeLinks.value.find(link => link.id === currentTab)
      if (currentTab) activeRouteTab.value = currentTab.id
      else
        activeRouteTab.value = funnelIsWebsite.value
          ? updatedRoute.value.params.step_id
            ? 'products'
            : 'pages'
          : 'steps'
    }
  } catch (e) {
    fetchingFunnelDetails.value = true
    console.error(e.message)
  }
}

const loadStep = () => {
  const routeName = unwrapValue(router.currentRoute)?.name
  if (
    funnelIsWebsite.value &&
    funnel.value?.category !== 'folder' &&
    ['websites_detail', 'websites-detail-v2'].includes(routeName)
  ) {
    // making website behavior same as funnel
    router.push({
      name: isV2SideBarEnabled.value ? 'website-pages-v2' : 'website_pages',
      params: {
        funnel_id: funnel.value?._id,
        location_id: locationId,
      },
    })
    return
  }

  if (
    funnel.value?.category !== 'folder' &&
    ['webinars_detail', 'webinars-detail-v2'].includes(routeName)
  ) {
    // making webinar behavior same as funnel
    router.push({
      name: isV2SideBarEnabled.value ? 'webinar-pages-v2' : 'webinar_pages',
      params: {
        funnel_id: funnel.value?._id,
        location_id: locationId,
      },
    })
    return
  }

  if (
    ['funnels_detail', 'funnels-detail-v2'].includes(routeName) &&
    funnel.value?.category !== 'folder'
  ) {
    router.push({
      name: isV2SideBarEnabled.value ? 'funnel-steps-v2' : 'funnel_steps',
      params: {
        funnel_id: funnel.value?._id,
        location_id: locationId,
      },
    })
  }

  if (
    ['stores_detail', 'stores-detail-v2'].includes(routeName) &&
    funnel.value?.category !== 'folder'
  ) {
    router.push({
      name: isV2SideBarEnabled.value ? 'store-pages-v2' : 'store_pages',
      params: {
        funnel_id: funnel.value?._id,
        location_id: locationId,
      },
    })
  }
}

const getBackRouteFromCurrentPath = () => {
  const currentRouteName =
    unwrapValue(router.currentRoute)?.name?.toLowerCase() || ''
  const currentRoutePath =
    unwrapValue(router.currentRoute)?.path?.toLowerCase() || ''

  // Check route name/path to determine where user came from
  if (
    currentRouteName.includes('store') ||
    currentRoutePath.includes('/stores')
  ) {
    return isV2SideBarEnabled.value ? 'stores-funnels-v2' : 'stores_funnels'
  }
  if (
    currentRouteName.includes('website') ||
    currentRoutePath.includes('/websites')
  ) {
    return isV2SideBarEnabled.value ? 'websites-funnels-v2' : 'websites_funnels'
  }
  if (
    currentRouteName.includes('webinar') ||
    currentRoutePath.includes('/webinars')
  ) {
    return isV2SideBarEnabled.value ? 'webinars-funnels-v2' : 'webinars_funnels'
  }
  if (
    currentRouteName.includes('funnel') ||
    currentRoutePath.includes('/funnels')
  ) {
    return isV2SideBarEnabled.value ? 'funnels-page-v2' : 'all_funnels'
  }

  // Fallback to entity-based logic
  return listingPageRouteName.value
}

const backRoute = () => {
  const backRouteName = getBackRouteFromCurrentPath()

  if (funnel.value?.parentId) {
    router.push({
      name: backRouteName,
      query: {
        folder: funnel.value?.parentId,
      },
    })
  } else {
    router.push({ name: backRouteName })
  }
}

const onTabClick = (tab: string) => {
  activeRouteTab.value = tab
  const toRoute = routeLinks.value.find(link => link.id === tab)
  router.push(toRoute)
}

onBeforeMount(() => {
  // eslint-disable-next-line listeners/no-inline-function-event-listener
  emitter.on('update:route', res => {
    updatedRoute.value = res
    if (
      funnelIsWebsite.value &&
      (res.name === 'website-step-product-v2-edit' ||
        res.name === 'store-step-product-v2-edit')
    ) {
      emitter.emit('onPageTabClick', 'create-product')
    }
  })
  // eslint-disable-next-line listeners/no-inline-function-event-listener
  emitter.on('update:store', res => {
    updatedStore.value = res
    stringifiedEditorActiveViewers.value = JSON.stringify(
      updatedStore.value?.state?.funnel?.editorActiveViewers
    )
  })
  // eslint-disable-next-line listeners/no-inline-function-event-listener
  emitter.on('onPageTabClick', tab => (activeRouteTab.value = tab))
})

onBeforeUnmount(() => {
  emitter.off('update:route', res => {
    updatedRoute.value = res
  })
  emitter.off('update:store', res => {
    updatedStore.value = res
  })
  emitter.off('onPageTabClick', tab => (activeRouteTab.value = tab))
})

watch(
  () => funnel.value?.domainId,
  async newValue => {
    funnelDomain.value = await getFunnelDomain(newValue)
  }
)

watch(
  () => updatedRoute.value,
  async (newValue, oldValue) => {
    const {
      name: newRouteName,
      params: {
        step_id: newStepId,
        funnel_id: newFunnelId,
        location_id: newLocationId,
      },
    } = newValue

    const {
      name: oldRouteName,
      params: { funnel_id: oldFunnelId, location_id: oldLocationId },
    } = oldValue

    if (oldLocationId !== newLocationId) {
      let pageName = getFunnelWebsiteListingRoute(funnel.value)
      if (isV2SideBarEnabled.value) {
        pageName = getFunnelWebsiteRoute(funnel.value)
      }

      router.push({
        name: pageName,
        params: { location_id: newLocationId },
      })
      return
    }

    if (oldFunnelId !== newFunnelId) {
      locationId = unwrapValue(router.currentRoute)?.params?.location_id
      funnelId.value = unwrapValue(router.currentRoute)?.params?.funnel_id
      funnelDomain.value = await getFunnelDomain(funnel.value?.domainId)
      let location = await store.dispatch('locations/getById', locationId)
      if (!location) {
        const {
          data: { location: locationResponse },
        } = await LocationServices.getById(locationId)
        location = locationResponse
      }
      locationConnectMode.value = location.stripeConnectMode === 'live'
      return
    }

    if (newRouteName === 'funnel_steps') {
      router.push({
        name: oldRouteName,
        params: {
          step_id: newStepId,
          funnel_id: newFunnelId,
          location_id: newLocationId,
        },
      })
    }

    if (newRouteName === 'funnel-steps-v2') {
      if (oldRouteName === 'funnel-step-product-v2-edit') return // product edit glitch fix
      router.push({
        name: oldRouteName,
        params: {
          step_id: newStepId,
          funnel_id: newFunnelId,
          location_id: newLocationId,
        },
      })
    }
  }
)

const updateFunnelName = async (payload: {
  name: string
  url: string
  domainId: string
}) => {
  funnel.value.name = payload.name
  funnel.value.url = payload.url
  funnel.value.domainId = payload.domainId

  try {
    if (funnel.value?.domainId) {
      const { data: regexRedirects } = await FunnelServices.getRegexRedirects({
        domainId: funnel.value.domainId,
        locationId: locationId,
      })
      regexRedirectExists.value = regexRedirects?.[0]
    }
  } catch (error) {
    console.error(error)
  }
}

watch(
  () => funnel.value?.orderFormVersion,
  newValue => {
    if (
      [
        'funnel_step_product',
        'funnel-step-product-v2',
        'funnel_step_products',
        'funnel-step-products-v2',
      ].includes(updatedRoute.value.name)
    ) {
      let name = newValue === 2 ? 'funnel_step_products' : 'funnel_step_product'
      if (isV2SideBarEnabled.value)
        name =
          newValue === 2 ? 'funnel-step-products-v2' : 'funnel-step-product-v2'
      router.push({
        name,
        params: {
          funnel_id: funnelId.value,
          location_id: locationId,
          step_id: updatedRoute.value.params?.step_id,
        },
      })
    }
  }
)

watch(
  () => funnel.value?.category,
  newValue => {
    if (newValue === 'folder') {
      router.push({
        name: getFunnelWebsiteRoute(funnel.value),
        query: {
          folder: funnel.value?._id,
        },
      })
    }
  }
)

onBeforeMount(async () => {
  emitter.on('fetch-funnel', fetchFunnel)
  emitter.on('update-funnel-name', updateFunnelName)
})

onBeforeUnmount(() => {
  emitter.off('fetch-funnel', fetchFunnel)
  emitter.off('update-funnel-name', updateFunnelName)
})
</script>
<template>
  <div>
    <section
      v-if="!fetchingFunnelDetails && funnel?.category !== 'folder' && funnel"
    >
      <FunnelWebsiteDetailPageHeader
        :funnel="funnel"
        :funnelDomain="funnelDomain"
        :funnelLink="funnelLink"
        @onBackClick="backRoute"
      />
      <div v-if="regexRedirectExists" class="mt-2">
        <UIAlert
          v-if="regexRedirectExists"
          id="regex-redirect-error"
          type="info"
          :closable="false"
        >
          <template #title>{{ t('common.info') }}</template>
          <template #content>{{
            t('common.redirectExistsAlert', {
              type:
                funnel?.type === 'website'
                  ? t('common.website')
                  : t('common.funnel'),
              source_domain: regexRedirectExists?.domain ?? '',
              target_domain: regexRedirectExists?.target ?? '',
            })
          }}</template>
        </UIAlert>
      </div>
      <UITabs
        type="line"
        :value="activeRouteTab"
        @update:value="onTabClick"
        class="mt-3"
        id="tabs"
      >
        <UITab
          :name="link.id"
          :tab="link.text"
          v-for="link in routeLinks"
          :key="link.id"
        >
          <UITextSmMedium>{{ link.text }}</UITextSmMedium>
        </UITab>
      </UITabs>
      <FunnelSteps
        v-if="activeRouteTab === 'steps' || activeRouteTab === 'pages'"
        :route="updatedRoute"
        :editorActiveViewers="stringifiedEditorActiveViewers"
        :isV2SideBarEnabled="isV2SideBarEnabled"
      />
      <FunnelStats v-if="activeRouteTab === 'stats'" />
      <FunnelProductSelect
        v-if="activeRouteTab === 'product-select' && funnel.isStoreActive"
      />
      <FunnelSales v-if="activeRouteTab === 'sales'" />
      <FunnelSettings v-if="activeRouteTab === 'settings'" />
      <FunnelSecurity v-if="activeRouteTab === 'security'" />
      <FunnelEvents v-if="activeRouteTab === 'events'" :funnel="funnel" />
      <FunnelProductList
        v-if="activeRouteTab === 'products'"
        :stepId="updatedRoute?.params?.step_id"
        :route="updatedRoute"
      />
      <FunnelStepProductCreate
        v-if="
          activeRouteTab === 'create-product' &&
          (updatedRoute?.params?.step_id || updatedRoute?.query?.step_id)
        "
        :route="updatedRoute"
        :funnelIsWebsite="funnelIsWebsite"
        :orderFormVersion="funnel?.orderFormVersion"
        :funnel="funnel"
      />
    </section>
    <section v-else>
      <UISpin class="flex" />
    </section>
  </div>
</template>
<style scoped>
.funnel-title {
  max-width: 60%;
}

.funnel-title h2 {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
