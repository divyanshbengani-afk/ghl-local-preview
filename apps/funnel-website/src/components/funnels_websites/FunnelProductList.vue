<script lang="ts" setup>
import { useFunnelProductsHelper } from '@/composition/useFunnelProductsHelper'
import { useVueI18n } from '@/plugin/vue-i18n'
import { FunnelServices } from '@/service/FunnelService'
import { LocationServices } from '@/service/LocationService'
import { PlusIcon } from '@gohighlevel/ghl-icons/24/outline'
import { UIButton, UIContentWrap, UITable, UITag } from '@gohighlevel/ghl-ui'
import {
  inject,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'
import { useRouter } from 'vue-router'
import ConfirmDeleteModal from './ConfirmDeleteModal.vue'
import { useRoute } from 'vue-router'
const route = useRoute()
const t = useVueI18n()

defineProps<{
  stepId: string
}>()
const emit = defineEmits<{
  (e: 'editFunnelProduct', payload: string): void
}>()
const router = useRouter()
const emitter = inject<any>('emitter')
const locale = inject<any>('locale')

const totalFunnelProducts = ref([])
const {
  tableConfig,
  paymentMode,
  isWebsite,
  showDeleteModal,
  isEditFunnelProduct,
  selectedProduct,
  isStripeConnected,
  funnel,
  fetchIntegrations,
  loadFunnel,
} = useFunnelProductsHelper()
const loading = ref(true)
const locationConnectMode = ref('')
const allowPaymentModeOption = ref(false)

const perPage = ref(10)
const page = ref(1)
const totalPages = ref(0)
const funnelProductsPerPage = ref([])
const deleteProductLoading = ref(false)

onMounted(async () => {
  const {
    data: { location },
  } = await LocationServices.getById(route?.params?.location_id)

  locationConnectMode.value = location.stripeConnectMode || true
  allowPaymentModeOption.value = !location.stripe?.publishable_key

  loading.value = true
  await loadFunnel(route?.params?.funnel_id, locationConnectMode.value)
  await fetchIntegrations(route?.params?.location_id)
  await loadFunnelProducts()
})

function addNewProduct() {
  let routeName = 'funnel_step_product_v2'
  if (isWebsite.value) {
    emitter.emit('onPageTabClick', 'create-product')
    routeName = 'website_step_product_v2'
    if (funnel.value.isStoreActive) routeName = 'store_step_product_v2'
  }

  const routeConfig = {
    name: routeName,
    params: { step_id: route?.params?.step_id },
  }

  // Only add query params for store routes (where step_id is not in the path)
  if (routeName === 'store_step_product_v2') {
    routeConfig.query = {
      step_id: route?.params?.step_id,
    }
  }

  router.push(routeConfig)
}

async function loadFunnelProducts() {
  try {
    const params = {
      locationId: route?.params?.location_id,
      funnel: route?.params?.funnel_id,
      step: route?.params?.step_id,
    }
    const productsResponse = {
      products: [],
    }
    if (funnel.value.orderFormVersion === 2) {
      const { data } = await FunnelServices.fetchFunnelProducts(params)
      productsResponse.products = data?.products
    } else {
      const v1FunnelProducts = funnel.value.steps.find(
        step => route?.params?.step_id === step.id
      )?.products

      v1FunnelProducts
        ?.map(product => {
          if (product.deleted) return
          const productObj = {
            bumpProduct: product.bumpProduct,
            name: product.productName,
            _id: product.id,
            price: {
              currency: product.currencyPicked,
              amount: product.productPrice || product.priceDisplay || '$0',
              type: product.paymentType,
            },
            updatedAt: funnel.value.dateUpdated,
          }
          productsResponse.products.push(productObj)
        })
        .filter(p => p)
    }
    totalFunnelProducts.value = productsResponse?.products
    totalPages.value = Math.ceil(
      totalFunnelProducts.value?.length / perPage.value
    )
    funnelProductsPerPage.value = totalFunnelProducts.value.slice(
      page.value - 1,
      perPage.value
    )
    if (totalPages.value < page.value) {
      page.value = 1
    }
    loading.value = false
  } catch (error) {
    console.error('Error loading funnel products', error)
    loading.value = false
  }
}

const onClickDelete = async () => {
  try {
    deleteProductLoading.value = true
    if (funnel.value.orderFormVersion !== 2) {
      const stepToUpdate = funnel.value.steps.find(
        step => route?.params?.step_id === step.id
      )

      if (stepToUpdate) {
        stepToUpdate.products = stepToUpdate.products.map(product => {
          product.plan_id = product.plan_id ?? product.planId
          product.product_id = product.product_id ?? product.productId

          delete product.planId
          delete product.productId
          if (product.id === selectedProduct.value._id) product.deleted = true
          return product
        })

        await FunnelServices.updateFunnelStep({
          funnelId: funnel.value._id,
          payload: {
            stepId: stepToUpdate.id,
            products: stepToUpdate.products,
          },
        })
      }
    } else await FunnelServices.deleteFunnelProduct(selectedProduct.value._id)
    deleteProductLoading.value = false
    showDeleteModal.value = false
    loadFunnelProducts()
  } catch (error) {
    console.error(error)
    deleteProductLoading.value = false
    showDeleteModal.value = false
  }
}

const goToFunnelSettings = () => {
  emitter.emit('onPageTabClick', 'settings')
}

const pageChange = change => {
  page.value = change
  funnelProductsPerPage.value = totalFunnelProducts.value.slice(
    (page.value - 1) * perPage.value,
    perPage.value * page.value
  )
}

const onClickEditProduct = () => {
  router.push({
    name: isWebsite.value
      ? funnel.value.isStoreActive
        ? 'store_step_product_v2_edit'
        : 'website_step_product_v2_edit' // found
      : 'funnel_step_product_v2_edit',
    params: {
      funnel_product_id: selectedProduct.value._id,
    },
    query: {
      step_id: route.params.step_id,
    },
  })
}

watch(
  () => isEditFunnelProduct.value,
  newValue => {
    if (newValue) emit('editFunnelProduct', selectedProduct.value._id)
  }
)

watch(
  () => route,
  async () => {
    loading.value = true
    await loadFunnel(route?.params?.funnel_id, locationConnectMode.value)
    await fetchIntegrations(route?.params?.location_id)
    await loadFunnelProducts()
  }
)

onBeforeMount(() => {
  emitter.on('onClickEditProduct', onClickEditProduct)
})

onBeforeUnmount(() => {
  emitter.off('onClickEditProduct', onClickEditProduct)
})
</script>
<template>
  <div class="px-2 py-3" id="funnel-products-list">
    <UITag :round="false" class="flex justify-center rounded-md">{{
      t('common.productListInfo1')
    }}</UITag>
    <UITag
      :round="false"
      class="flex justify-center mt-3 rounded-md"
      v-if="allowPaymentModeOption && !paymentMode"
      >{{ t('common.productListInfo2') }}
      <a @click="goToFunnelSettings()">{{ t('common.here') }}</a></UITag
    >
    <UIButton
      id="add-step"
      type="primary"
      class="float-right mt-3"
      :disabled="
        (funnel?.orderFromVersion === 1 && !isStripeConnected) ||
        route?.params.step_id === 'create'
      "
      @click="addNewProduct"
    >
      <PlusIcon class="mr-2 w-4 h-4" /> {{ t('common.addProduct') }}
    </UIButton>
    <UIContentWrap class="p-0 text-black" :locale="locale">
      <UITable
        id="funnel-step-products"
        transparent
        :columns="tableConfig"
        :loading="loading"
        :pageCount="totalPages"
        :data="funnelProductsPerPage"
        :enableTextSearch="false"
        @update:page="pageChange"
      >
      </UITable>
    </UIContentWrap>
    <ConfirmDeleteModal
      :show="showDeleteModal"
      :title="`${t('common.deleteProduct')} - ${selectedProduct?.name}`"
      :loading="deleteProductLoading"
      :warningText="t('common.deleteProductWarningText')"
      @onClickDelete="onClickDelete"
      @closeDeleteModal="showDeleteModal = false"
    />
  </div>
</template>

<style>
#funnel-products-list .ghl-table-container {
  margin-top: 70px;
}
#funnel-products-list .table-container .n-data-table .n-data-table-td {
  padding: 10px 15px !important;
}
#funnel-products-list .table-container table thead tr th,
.table-container .n-data-table .n-data-table-th {
  padding: 12px 15px !important;
}
</style>
