<script lang="ts" setup>
import { useFunnelProductCreateHelper } from '@/composition/useFunnelProductCreateHelper'
import { useFunnelV1ProductCreateHelper } from '@/composition/useFunnelV1ProductCreateHelper'
import { useVueI18n } from '@/plugin/vue-i18n'
import {
  UIButton,
  UIForm,
  UIFormItem,
  UIInput,
  UIRadio,
  UISelect,
  UISwitch,
} from '@gohighlevel/ghl-ui'
import { debounce } from 'lodash'
import { onMounted } from 'vue'
import { PRODUCT_TYPE_OPTIONS } from '../../helper/const'
import { useRoute } from 'vue-router'
const t = useVueI18n()

defineProps<{
  funnelIsWebsite: boolean
  orderFormVersion: number
}>()
const route = useRoute()
const {
  root,
  fetchingPlans,
  currencyOptions,
  priceDisplayOverride,
  enableAuthorizeCard,
  productDescription,
  enableMembershipOffer,
  enableBumpProduct,
  membershipOffers,
  enableCardAuthCharge,
  v1ProductType,
  enableUpFrontCost,
  trialPeriod,
  products,
  paymentType,
  rules,
  productObj,
  saving,
  selectedProduct,
  onDisableAuth,
  goToProducts,
  saveV1Product,
  loadFunnelProduct,
  updateSelectedProduct,
  onDisableUpFrontCost,
  updatePaymentType,
  handleScroll,
  loadStripeProducts,
  onSearchStripePlan,
  fetchFunnel,
} = useFunnelV1ProductCreateHelper()

const { goToProductListPage } = useFunnelProductCreateHelper()

const debouncedSearchStripePlan = debounce(
  (e: string) =>
    onSearchStripePlan(e, { ...route?.params, ...route?.query }),
  700
)

onMounted(async () => {
  await fetchFunnel()
  await loadFunnelProduct(route?.params)
  await loadStripeProducts(route?.params)
})
</script>
<template>
  <div>
    <div class="px-4">
      <div class="p-1 text-base font-bold">
        {{ t('common.v1FunnelCreateProductHeading') }}
      </div>
      <div class="p-1 text-sm">
        {{ t('common.v1FunnelcreateProductHeading2') }}
      </div>
      <div
        v-for="(type, index) in PRODUCT_TYPE_OPTIONS"
        :key="index"
        style="padding: 2px 0px"
      >
        <UIRadio
          :id="type.value"
          :checked="paymentType === type.value"
          :value="type.value"
          :name="type.label"
          @change="updatePaymentType"
        >
          {{ t(`common.${type.value}`) }}
        </UIRadio>
      </div>
    </div>
    <UIForm
      id="addEditProduct"
      ref="root"
      :model="productObj"
      :rules="rules"
      class="px-4 pt-3"
    >
      <UIFormItem
        v-if="
          paymentType === v1ProductType.SUBSCRIPTION ||
          paymentType === v1ProductType.PAYMENT_PLAN
        "
        :label="t('common.stripePlan')"
        path="selectedProduct"
      >
        <UISelect
          id="product"
          :reset-menu-on-options-change="false"
          :loading="fetchingPlans"
          :value="selectedProduct.label"
          :options="products"
          :filterable="true"
          :placeholder="t('common.searchPlan')"
          :size="'medium'"
          @update:value="updateSelectedProduct"
          @scroll="e => handleScroll(e, route?.params)"
          @search="debouncedSearchStripePlan"
        />
        <div class="mt-2 text-xs text-gray-500">
          {{ t('common.createNewProduct') }}
          <a @click="goToProductListPage"> {{ t('common.here') }}. </a>
        </div>
      </UIFormItem>
      <UIFormItem :label="t('common.productName')" path="productName">
        <UIInput id="productNameV1" v-model="productObj.productName" />
      </UIFormItem>
      <div class="flex" v-if="paymentType === v1ProductType.ONETIME">
        <UIFormItem
          :label="t('common.productPrice')"
          class="mr-3 w-1/2"
          path="productObj.productPrice"
        >
          <UIInput
            id="productPrice"
            type="number"
            v-model="productObj.productPrice"
          />
        </UIFormItem>
        <UIFormItem
          :label="t('common.currency')"
          class="w-1/2"
          path="productObj.productCurrency"
        >
          <UISelect
            id="currency"
            v-model:value="productObj.productCurrency"
            :options="currencyOptions"
            :placeholder="t('common.searchPrice')"
            :size="'medium'"
          />
        </UIFormItem>
      </div>
      <UIFormItem :label="t('common.priceDisplayOverride')">
        <UIInput id="priceDisplayOverride" v-model="priceDisplayOverride" />
        <div class="mt-2 text-xs text-gray-500">
          {{ t('common.priceDisplayOverrideInfo') }}
        </div>
      </UIFormItem>
      <UIFormItem :label="t('common.productDescription')">
        <UIInput id="productDescription" v-model="productDescription" />
        <div class="mt-2 text-xs text-gray-500">
          {{ t('common.productDescriptionInfo') }}
        </div>
      </UIFormItem>
      <UIFormItem
        v-if="paymentType === v1ProductType.PAYMENT_PLAN"
        :label="t('common.numberOfPayments')"
        path="numberOfPayments"
      >
        <UIInput
          id="numberOfPayments"
          type="number"
          v-model="productObj.numberOfPayments"
        />
        <div class="mt-2 text-xs text-gray-500">
          {{ t('common.numberOfPaymentsDescription') }}
        </div>
      </UIFormItem>
      <div class="flex" v-if="paymentType === v1ProductType.SUBSCRIPTION">
        <UIFormItem :label="t('common.trailPeriod')" class="mr-2 w-1/2">
          <UIInput
            id="trialPeriod"
            v-model="trialPeriod"
            path="numberOfPayments"
          />
          <div class="mt-2 text-xs text-gray-500">
            {{ t('common.trailPeriodInfo') }}
          </div>
        </UIFormItem>
        <UIFormItem :label="t('common.enableUpFrontCost')" class="w-1/2">
          <UISwitch
            v-model:value="enableUpFrontCost"
            class="mt-2"
            @update:value="onDisableUpFrontCost"
          ></UISwitch>
          <div class="mt-2 text-xs text-gray-500">
            {{ t('common.enableUpFrontCostInfo') }}
          </div>
        </UIFormItem>
      </div>
      <div class="flex" v-if="enableUpFrontCost">
        <UIFormItem
          :label="t('common.upFrontFee')"
          class="mt-2 mr-3 w-1/2"
          path="upFrontFee.amount"
        >
          <UIInput
            id="authorizeAmount"
            v-model="productObj.upFrontFee.amount"
          />
        </UIFormItem>
        <UIFormItem
          :label="t('common.currency')"
          class="mt-2 w-1/2"
          path="upFrontFee.currency"
        >
          <UISelect
            id="currency"
            v-model:value="productObj.upFrontFee.currency"
            :options="currencyOptions"
            :placeholder="t('common.searchPrice')"
            :size="'medium'"
          />
        </UIFormItem>
      </div>
      <div class="flex">
        <div class="py-2 pr-3 w-1/2">
          <div class="text-sm font-bold">
            {{ t('common.membershipOffer') }}
          </div>
          <div class="text-xs">{{ t('common.membershipOfferInfo') }}</div>
          <UISwitch
            v-model:value="enableMembershipOffer"
            class="mt-2"
          ></UISwitch>
          <UIFormItem
            v-if="enableMembershipOffer"
            :label="t('common.selectMembershipOffer')"
            path="selectedMembershipOffer"
            class="mt-2"
          >
            <UISelect
              id="memberShipOffers"
              v-model:value="productObj.selectedMembershipOffer"
              :options="membershipOffers"
              placeholder=""
              :size="'medium'"
            />
          </UIFormItem>
        </div>
        <div class="py-2 w-1/2">
          <div class="text-sm font-bold">{{ t('common.bumpProduct') }}</div>
          <div class="text-xs">
            {{ t('common.bumpProductInfo') }}
          </div>
          <UISwitch v-model:value="enableBumpProduct" class="mt-2"></UISwitch>
        </div>
      </div>
      <div
        class="py-2"
        v-if="paymentType !== v1ProductType.ONETIME && enableAuthorizeCard"
      >
        <div class="text-sm font-bold">{{ t('common.authorizeCard') }}</div>
        <div class="text-xs">{{ t('common.authorizeCardInfo') }}</div>
        <UISwitch
          v-model:value="enableCardAuthCharge"
          @update:value="onDisableAuth"
        ></UISwitch>
        <div class="flex">
          <UIFormItem
            v-if="enableCardAuthCharge"
            :label="t('common.authorizeAmount')"
            class="mt-2 mr-3 w-1/2"
            path="cardAuthConfig.amount"
          >
            <UIInput
              id="authorizeAmount"
              type="number"
              v-model="productObj.cardAuthConfig.amount"
            />
          </UIFormItem>
          <UIFormItem
            v-if="enableCardAuthCharge"
            :label="t('common.currency')"
            class="mt-2 w-1/2"
            path="cardAuthConfig.currency"
          >
            <UISelect
              id="currency"
              v-model:value="productObj.cardAuthConfig.currency"
              :options="currencyOptions"
              :placeholder="t('common.searchPrice')"
              :size="'medium'"
            />
          </UIFormItem>
        </div>
      </div>
    </UIForm>
    <div class="float-right mb-3">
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
        @click="() => saveV1Product(funnelIsWebsite, route)"
        >{{ t('common.save') }}</UIButton
      >
    </div>
  </div>
</template>
<style>
#currency .n-base-selection-label {
  height: 40px;
}
</style>
