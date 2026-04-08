<script lang="ts" setup>
import { useVueI18n } from '@/plugin/vue-i18n'
import { Funnel } from '@/service/FunnelService'
import { unwrapValue } from '@platform-ui/vue-compat-utils'
import {
  computed,
  inject,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'
import { useRouter } from 'vue-router'
import FunnelProductList from './FunnelProductList.vue'
import FunnelStepOverview from './FunnelStepOverview.vue'
import FunnelStepProductCreate from './FunnelStepProductCreate.vue'
import FunnelStepPublish from './FunnelStepPublish.vue'
import FunnelStepTabs from './FunnelStepTabs.vue'
const props = defineProps<{
  funnel: Funnel
  stepDetails: any
  editorActiveViewers: any
  cloningFunnelStep: boolean
  orderFormVersion: number
  importingFunnelStep: boolean
  funnelIsWebsite: boolean
  isLoading: boolean
  isV2SideBarEnabled: boolean
  route: any
}>()

const t = useVueI18n()
const store = inject<any>('store')
const router = useRouter()
const emitter = inject<any>('emitter')

const routeMapping = ref({
  funnel_step_overview: { route: 'funnel-step-overview-v2', text: 'overview' },
  funnel_step_product: { route: 'funnel-step-product-v2', text: 'products' },
  funnel_step_publish: { route: 'funnel-step-publish-v2', text: 'publishing' },
  funnel_step_products: { route: 'funnel-step-products-v2', text: 'products' },
})

const selectedProductToEdit = ref<string>(props.route?.params.funnel_product_id)

const selectedStepTab = ref<string>()
const showCreateOrEditFunnelProduct = ref<boolean>(false)

onMounted(() => {
  setSelectedStepTab(props.route)
})

const stepId = computed((): string => {
  return props.route?.params.step_id
})
const funnelId = computed((): string => {
  return props.route?.params.funnel_id
})
const locationId = computed((): string => {
  return props.route?.params.location_id
})
const getSideBarVersion = computed((): string => {
  return store.getters['sidebarv2/getVersion']
})

const funnelStepTabs = computed(() => {
  return [
    {
      text: `${t('funnel.overview')}`,
      name: 'funnel-step-overview-v2',
      id: 'overview',
    },
    {
      text: `${t('common.products')}`,
      name: props.orderFormVersion
        ? 'funnel-step-product-v2'
        : 'funnel-step-products-v2',
      id: 'products',
    },
    {
      text: `${t('funnel.publishing')}`,
      name: 'funnel-step-publish-v2',
      id: 'publishing',
    },
  ]
})

// To set current step tab and show create/edit funnel product
const setSelectedStepTab = route => {
  const currentRouteTab = route?.path?.split('/').pop()
  showCreateOrEditFunnelProduct.value = false
  switch (currentRouteTab) {
    case 'overview': {
      selectedStepTab.value = 'overview'
      break
    }
    case 'product': {
      selectedStepTab.value = 'products'
      break
    }
    case 'products': {
      selectedStepTab.value = 'products'
      break
    }
    case selectedProductToEdit.value:
    case 'create': {
      selectedStepTab.value = 'products'
      showCreateOrEditFunnelProduct.value = true
      break
    }
    case 'publish': {
      selectedStepTab.value = 'publishing'
      break
    }
    default:
      break
  }
  emitter.emit(
    'updateCurrentTab',
    routeMapping.value[getRouteName(selectedStepTab.value)]?.route
  )
}

const getRoute = (routeName: string, params: any) => {
  if (getSideBarVersion.value == 'v2') {
    return {
      name: routeMapping.value[routeName].route,
      params,
    }
  } else {
    return {
      name: routeName,
      params,
    }
  }
}

const getRouteName = param => {
  let route = ''

  Object.entries(routeMapping.value).map(entry => {
    if (entry[1].text === param) {
      if (param === 'products' && props.orderFormVersion !== 2)
        route = 'funnel_step_product'
      if (getSideBarVersion.value == 'v2') route = entry[0]
    }
  })

  return route
}

const onTabClick = param => {
  selectedStepTab.value = param
  const route = getRouteName(param)

  const toRoute = getRoute(route, {
    step_id: stepId.value,
    funnel_id: funnelId.value,
    location_id: locationId.value,
  })
  if (unwrapValue(router.currentRoute)?.params?.funnel_id === funnelId.value) {
    // if the current route is the same as the funnel id, then push the toRoute
    // note: every location switch from location dropdown will trigger this
    router.push(toRoute)
  }
  emitter.emit('updateCurrentTab', route)
}

watch(
  () => props.route,
  newValue => {
    setSelectedStepTab(newValue)
  }
)

onBeforeMount(() => {
  emitter.on('onStepTabClick', (tab: string) => onTabClick(tab))
})

onBeforeUnmount(() => {
  emitter.off('onStepTabClick', (tab: string) => onTabClick(tab))
})
</script>
<template>
  <div class="bg-white px-4 funnel-step-details" id="funnel-step-details">
    <div class="flex justify-between items-center w-full border-b">
      <span class="text-base mt-5 truncate">{{ stepDetails.name }}</span>
      <FunnelStepTabs
        :tabs="funnelStepTabs"
        :activeTab="selectedStepTab"
        @onTabClick="onTabClick"
      />
    </div>
    <FunnelStepOverview
      v-if="selectedStepTab === 'overview'"
      :funnel="funnel"
      :funnelIsWebsite="funnelIsWebsite"
      :cloningFunnelStep="cloningFunnelStep"
      :route="route"
      :editorActiveViewers="editorActiveViewers"
      :stepId="stepId"
      :isLoading="isLoading"
      :funnelStep="stepDetails"
      :importingFunnelStep="importingFunnelStep"
      @onSettingsClick="onTabClick"
    />
    <FunnelProductList
      v-if="selectedStepTab === 'products' && !showCreateOrEditFunnelProduct"
      :stepId="stepDetails._id"
      :route="route"
      :isV2SideBarEnabled="isV2SideBarEnabled"
      @editFunnelProduct="e => (selectedProductToEdit = e)"
    />
    <FunnelStepPublish
      v-if="selectedStepTab === 'publishing'"
      :stepId="stepId"
      :funnelStep="stepDetails"
      :domainId="funnel.domainId"
    />
    <FunnelStepProductCreate
      v-if="showCreateOrEditFunnelProduct"
      :route="route"
      :funnelIsWebsite="funnelIsWebsite"
      :orderFormVersion="orderFormVersion"
      :funnel="funnel"
    />
    <br />
  </div>
</template>
<style>
h3.archived-header {
  font-size: 20px;
}
#funnel-step-details .mt-5 {
  margin-top: 1.25rem !important;
}
#funnel-step-details .p-4 {
  padding: 1rem !important;
}
.funnel-step-details {
  width: 100%;
}
@media (min-width: 992px) {
  .funnel-step-details {
    -webkit-box-flex: 0;
    -ms-flex: 0 0 75%;
    flex: 0 0 75%;
    max-width: 75%;
  }
}
</style>
