<script lang="ts" setup>
import { useFunnelProductCreateHelper } from '@/composition/useFunnelProductCreateHelper'
import { useVueI18n } from '@/plugin/vue-i18n'
import { Funnel } from '@/service/FunnelService'
import { FlipBackwardIcon } from '@gohighlevel/ghl-icons/24/outline'
import {
  UIAlert,
  UIButton,
  UICollapse,
  UICollapseItem,
  UIForm,
  UIFormItem,
  UIInput,
  UIInputNumber,
  UIRadio,
  UISelect,
  UISwitch,
} from '@gohighlevel/ghl-ui'
import { computed, onMounted, watch } from 'vue'
import OrderFromOptionsV1 from '../common/OrderFromOptionsV1.vue'
import { useRoute } from 'vue-router'
const route = useRoute()
const t = useVueI18n()

const props = defineProps<{
  funnelIsWebsite: boolean
  orderFormVersion: number
  funnel: Funnel
}>()
const {
  productObj,
  rules,
  root,
  saving,
  allowMultiplePurchase,
  productType,
  selectedProduct,
  productsRawData,
  selectedPrice,
  priceDisplayOverride,
  products,
  prices,
  isLoadingProducts,
  loadProducts,
  goToProducts,
  updateSelectedProduct,
  goToProductListPage,
  updateSelectedPrice,
  handleChange,
  goToProductDetailPage,
  saveOrUpdateFunnelProduct,
  handleProductsScroll,
  handleProductsSearch,
  errorMessage,
} = useFunnelProductCreateHelper()

onMounted(async () => {
  if (props.orderFormVersion === 2)
    await loadProducts(route?.params, true, '')
})

const onProductsScroll = (e: Event) => {
  handleProductsScroll(e, route?.params)
}

const onProductsSearch = (query: string) => {
  handleProductsSearch(query, route?.params)
}

const funnelProduct = computed(() => route?.params?.funnel_product_id)
const funnelIsStore = computed(() => props.funnel?.isStoreActive)

const enableAuthorizeAmount = computed(() => {
  const product = productsRawData.value?.find(
    (product: any) => product._id === selectedProduct.value?.value
  )
  if (product) {
    const price = product.prices.find(
      (price: any) => price._id === selectedPrice.value.value
    )
    if (!price) return false
    return price.type === 'recurring'
  }
  return false
})

const _saveOrUpdateFunnelProduct = async () => {
  await saveOrUpdateFunnelProduct(
    funnelProduct.value,
    props.funnelIsWebsite,
    props.orderFormVersion,
    { ...route?.params, ...route?.query },
    funnelIsStore.value
  )
}

watch(
  () => selectedPrice.value?.value,
  (val: any) => {
    if (val) {
      const price = prices.value.find(({ value }: any) => value === val)

      if (price && !productObj.value.productName)
        productObj.value.productName = selectedProduct.value.label
    }
  }
)
watch(
  () => selectedProduct.value?.value,
  (newVal: any, oldVal: any) => {
    if (oldVal && newVal !== oldVal) {
      selectedPrice.value = { value: '', label: '' }
      productObj.value.productName = ''
    }
  }
)
</script>
<template>
  <div
    :id="funnelIsWebsite ? 'createProductWebsite' : 'createProduct'"
    class="p-4 mt-3"
    :class="{ 'card w-full': funnelIsWebsite }"
  >
    <div>
      <UIButton
        id="backToProducts"
        type="tertiary"
        @click="
          goToProducts(
            funnelIsWebsite,
            orderFormVersion,
            route?.params,
            funnelIsStore
          )
        "
      >
        <FlipBackwardIcon class="mr-2 w-6 h-6 cursor-pointer" />
        {{ t('common.backToProducts') }}
      </UIButton>
    </div>
    <div class="mt-2">
      <UIAlert
        v-if="errorMessage"
        id="createUpdateError"
        type="error"
        :closable="true"
      >
        <template #content>{{ errorMessage }}</template>
      </UIAlert>
    </div>
    <h3 class="mt-2 text-lg font-medium leading-6 text-gray-900">
      {{ t('common.products') }}
    </h3>
    <p class="mt-1 text-sm text-gray-500">
      {{ t('common.productsPageInfo') }}
    </p>
    <!-- OrderFromOptions for V1 funnels/websites -->
    <OrderFromOptionsV1
      v-if="orderFormVersion !== 2"
      :route="route"
      :funnel="funnel"
      :funnelIsWebsite="funnelIsWebsite"
      :orderFormVersion="orderFormVersion"
    />
    <UIForm
      v-else
      id="addEditProduct"
      ref="root"
      :model="productObj"
      :rules="rules"
    >
      <UIFormItem :label="t('common.products')" path="selectedProduct">
        <UISelect
          id="product"
          v-model:value="selectedProduct.value"
          :options="products"
          :placeholder="t('common.searchProducts')"
          :size="'medium'"
          filterable
          remote
          :loading="isLoadingProducts"
          :reset-menu-on-options-change="false"
          @search="onProductsSearch"
          @scroll="onProductsScroll"
          @update:value="e => updateSelectedProduct(e)"
        />
        <div class="mt-2 text-xs text-gray-500">
          {{ t('common.createNewProduct') }}
          <a @click="goToProductListPage">{{ ` ${t('common.here')}.` }}</a>
        </div>
      </UIFormItem>
      <UIFormItem
        v-if="selectedProduct.value"
        :label="t('common.price')"
        path="selectedPrice"
      >
        <UISelect
          id="price"
          v-model:value="selectedPrice.value"
          :options="prices"
          :placeholder="t('common.searchPrice')"
          :size="'medium'"
          @update:value="e => updateSelectedPrice(e)"
        />
        <div
          class="mt-2 text-xs text-gray-500"
          v-if="selectedProduct.value && selectedProduct.value"
        >
          {{ t('common.crateNewPrice') }}
          <span class="font-semibold">{{ selectedProduct.label }}</span>
          {{ t('common.clicking') }}
          <a @click="goToProductDetailPage"> {{ t('common.here') }}. </a>
        </div>
      </UIFormItem>
      <UIFormItem :label="t('common.productName')" path="productName">
        <UIInput id="productName" v-model="productObj.productName" />
      </UIFormItem>
      <UIFormItem :label="t('common.priceDisplayOverride')">
        <UIInput id="productName" v-model="priceDisplayOverride" />
        <div class="mt-2 text-xs text-gray-500">
          {{ t('common.priceDisplayOverrideInfo') }}
        </div>
      </UIFormItem>
      <UICollapse :displayDirective="'show'" arrowPlacement="right">
        <UICollapseItem
          :title="t('common.additionalOptions')"
          id="additionalOptions"
          class="text-blue-600"
        >
          <div>
            <UIRadio
              id="mainProduct"
              :checked="productType === 'mainProduct'"
              value="mainProduct"
              name="mainProduct"
              @change="handleChange"
            >
              {{ t('common.mainProduct') }}
            </UIRadio>
            <div class="p-3">
              <UISwitch
                v-model:value="allowMultiplePurchase"
                :disabled="productType === 'bumpProduct'"
              ></UISwitch>
              <span class="ml-3">{{ t('common.allowMultipleQuantity') }}</span>
            </div>
            <UIFormItem id="maxUnitsItem" path="maxQuantity">
              <UIInputNumber
                id="maxUnits"
                class="mx-3"
                number="number"
                :disabled="
                  !allowMultiplePurchase || productType === 'bumpProduct'
                "
                v-model="productObj.maxQuantity"
                :show-button="false"
                placeholder="1"
              /><span>{{ t('common.maxUnitsPerOrder') }}</span>
            </UIFormItem>
          </div>
          <div>
            <UIRadio
              id="bumpProduct"
              :checked="productType === 'bumpProduct'"
              value="bumpProduct"
              name="bumpProduct"
              @change="handleChange"
            >
              {{ t('common.bumpProduct') }}
            </UIRadio>
            <div class="mt-2 text-xs text-gray-500">
              {{ t('common.bumpProductInfo') }}
            </div>
          </div>
          <UIFormItem
            v-if="enableAuthorizeAmount"
            id="authorizeAmount"
            path="authorizeAmount"
            class="mt-2 w-3/5"
            :label="t('common.customAuthorization')"
          >
            <UIInput
              id="authorizeAmountInput"
              number="number"
              v-model="productObj.authorizeAmount"
              :placeholder="t('common.amount')"
            />
            <div class="mt-2 text-xs text-gray-500">
              {{ t('common.authorizeAmountInfo') }}
            </div>
          </UIFormItem>
        </UICollapseItem>
      </UICollapse>
    </UIForm>
    <div class="float-right mb-3" v-if="orderFormVersion === 2">
      <UIButton
        id="cancel"
        size="small"
        class="mr-4"
        @click="
          () => goToProducts(funnelIsWebsite, orderFormVersion, route?.params)
        "
        >{{ t('common.cancel') }}</UIButton
      >
      <UIButton
        id="save"
        size="small"
        type="primary"
        :loading="saving"
        @click="_saveOrUpdateFunnelProduct"
        >{{ t('common.save') }}</UIButton
      >
    </div>
  </div>
</template>
<style>
.limitInput {
  width: 6rem;
}
#backToProducts {
  box-shadow: none !important;
  color: #2563eb;
}
#backToProducts:hover {
  background-color: white;
  color: #2563eb;
}
.limitText {
  color: #f97316;
}
#addEditProduct .n-form-item-blank {
  display: block;
}
#createProduct {
  width: 70%;
}
#createProduct .n-collapse-item__header-main,
#createProductWebsite .n-collapse-item__header-main,
#createProductWebsite .n-collapse-item-arrow,
#createProduct .n-collapse-item-arrow {
  color: #2563eb;
}
#maxUnits {
  width: 90px !important;
}
#maxUnitsItem {
  display: block;
}
#maxUnitsItem .n-form-item-blank {
  display: flex;
}
@media (max-width: 1200px) {
  #createProduct {
    width: 100%;
  }
}
</style>
