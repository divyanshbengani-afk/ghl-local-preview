import { pickBy, uniqBy } from 'lodash'
import { computed, inject, ref } from 'vue'

import { useVueI18n } from '@/plugin/vue-i18n'
import { FunnelServices } from '@/service/FunnelService'
import { ProductServices } from '@/service/ProductService'
import { unwrapValue } from '@platform-ui/vue-compat-utils'
import { v4 as uuid } from 'uuid'
import { useRouter } from 'vue-router'
import { PRODUCT_TYPE } from '../helper/const'
import { currency } from '../helper/currency_helper'

export const useFunnelV1ProductCreateHelper = () => {
  const t = useVueI18n()
  const router = useRouter()
  const emitter = inject<any>('emitter')
  const store = inject<any>('store')
  const priceDisplayOverride = ref('')
  const products = ref([])
  const selectedProduct = ref({
    label: '',
    value: '',
    product_id: '',
    plan_id: '',
  })
  const selectedPrice = ref({ label: '', value: '' })

  const productObj = ref({
    productName: '',
    productPrice: '',
    selectedProduct: '',
    productCurrency: '',
    selectedMembershipOffer: '',
    cardAuthConfig: {
      amount: '',
      currency: '',
    },
    upFrontFee: {
      amount: '',
      currency: '',
    },
    numberOfPayments: '',
  })

  const saving = ref(false)
  const errorMessage = ref('')
  const productDescription = ref('')
  const enableMembershipOffer = ref(false)
  const enableBumpProduct = ref(false)
  const enableCardAuthCharge = ref(false)
  const enableUpFrontCost = ref(false)
  const fetchingPlans = ref(true)
  const funnel = ref({})

  const root = ref()

  const productType = ref('mainProduct')
  const v1ProductType = ref(PRODUCT_TYPE)
  const paymentType = ref('subscription')
  const trialPeriod = ref('')
  const service_starting_after = ref('')
  const good_starting_after = ref('')
  const stripePlanSearchString = ref('')

  const rules = {
    selectedProduct: {
      required: true,
      trigger: ['input', 'blur'],
      message: t('common.planIsRequired'),
    },
    productName: {
      required: true,
      trigger: ['input', 'blur'],
      message: t('common.productNameIsRequired'),
    },
    productPrice: {
      required: true,
      trigger: ['input', 'blur'],
      message: t('common.priceIsRequired'),
    },
    productCurrency: {
      required: true,
      trigger: ['input', 'blur'],
      message: t('common.currencyIsRequired'),
    },
    numberOfPayments: {
      required: true,
      trigger: ['input', 'blur'],
      message: t('common.numberOfPaymentsIsRequired'),
    },
    selectedMembershipOffer: {
      required: true,
      trigger: ['input', 'blur'],
      message: t('common.membershipOfferIsRequired'),
    },
    cardAuthConfig: {
      amount: {
        required: true,
        trigger: ['input', 'blur'],
        validator(_, value) {
          if (Number(value) <= 0) return new Error(t('common.customAuthError'))
        },
      },
      currency: {
        required: true,
        trigger: ['input', 'blur'],
        validator(_, value) {
          if (!value) return new Error(t('common.currencyIsRequired'))
        },
      },
    },
    upFrontFee: {
      amount: {
        required: true,
        trigger: ['input', 'blur'],
        validator(_, value) {
          if (Number(value) <= 0)
            return new Error(t('common.upFrontFeeIsRequired'))
        },
      },
      currency: {
        required: true,
        trigger: ['input', 'blur'],
        validator(_, value) {
          if (!value) return new Error(t('common.currencyIsRequired'))
        },
      },
    },
  }

  const enableAuthorizeCard = computed(() => {
    return (
      paymentType.value === 'subscription' ||
      paymentType.value === 'paymentPlan'
    )
  })

  const membershipOffers = computed(() => {
    const { offers } = store.state.membership
    if (offers && offers.length > 0)
      return offers.map(offer => {
        return {
          value: offer.key,
          label: offer.value,
        }
      })
    return []
  })

  const currencyOptions = computed(() => {
    const currencyOptions = []
    for (const key of Object.keys(currency)) {
      currencyOptions.push({
        label: currency[key].code,
        value: currency[key].code.toLowerCase(),
      })
    }
    return currencyOptions
  })

  const updatePaymentType = e => {
    paymentType.value = e.target.value
    productObj.value = {
      productName: '',
      productPrice: '',
      selectedProduct: '',
      productCurrency: '',
      selectedMembershipOffer: '',
      cardAuthConfig: {
        amount: '',
        currency: '',
      },
      upFrontFee: {
        amount: '',
        currency: '',
      },
      numberOfPayments: '',
    }
    trialPeriod.value = ''
    priceDisplayOverride.value = ''
    productDescription.value = ''
    selectedProduct.value = {
      value: '',
      label: '',
      product_id: '',
      plan_id: '',
    }
    enableBumpProduct.value = false
    enableMembershipOffer.value = false
  }

  const fetchFunnel = async () => {
    const {
      data: { data },
    } = await FunnelServices.fetchFunnelById(
      unwrapValue(router.currentRoute)?.params?.funnel_id
    )
    funnel.value = data
  }

  const onDisableAuth = val => {
    if (!val) {
      productObj.value.cardAuthConfig = {
        amount: '',
        currency: '',
      }
    }
  }

  const onDisableUpFrontCost = val => {
    if (!val) {
      productObj.value.upFrontFee = {
        amount: '',
        currency: '',
      }
    }
  }

  const updateSelectedProduct = e => {
    const product = products.value?.find(({ value }: any) => value === e)
    selectedProduct.value = product
    productObj.value.selectedProduct = selectedProduct.value.label
  }

  const goToProducts = (funnelIsWebsite, orderFormVersion, routerParams) => {
    if (funnelIsWebsite) {
      if (orderFormVersion === 2) {
        router.push({
          name: 'website_step_products',
          params: { step_id: routerParams?.step_id },
        })
      } else {
        router.push({
          name: 'website_products',
          params: { step_id: routerParams?.step_id },
        })
      }
      emitter.emit('onPageTabClick', 'products')
    } else
      router.push({
        name: 'funnel-step-products-v2',
        params: routerParams,
      })
  }

  const goToProductDetailPage = () => {
    router.push({
      name: 'product-details-v2',
      params: { id: selectedProduct.value.value },
    })
  }
  const goToProductListPage = () => {
    router.push({
      name: 'payments-products-v2',
    })
  }

  const loadStripeProducts = async routerParams => {
    const params = {
      locationId: routerParams.location_id,
      paymentMode: funnel.value?.isLivePaymentMode ? 'live' : 'test',
      limit: 20,
    } as any

    if (stripePlanSearchString.value)
      params.searchString = stripePlanSearchString.value
    else {
      params.serviceStartingAfter = service_starting_after.value
      params.goodStartingAfter = good_starting_after.value
    }

    try {
      const { data } = await ProductServices.getStripePlans(params)
      service_starting_after.value =
        data?.service_starting_after ?? service_starting_after.value
      good_starting_after.value =
        data?.good_starting_after ?? good_starting_after.value

      const stripePlans = data?.plans?.map((plan: any) => {
        return {
          ...plan,
          value: plan.plan_id,
        }
      })
      products.value.push(...stripePlans)
      products.value = uniqBy(products.value, 'value')
      if (products.value.length <= 10) {
        await loadStripeProducts(routerParams)
        return
      }
      fetchingPlans.value = false
      return stripePlans
    } catch (error) {
      fetchingPlans.value = false
      console.error('Unable to fetch stripe plans', error)
    }
  }

  const handleScroll = async (e: Event, routerParams) => {
    const currentTarget = e.currentTarget as HTMLElement
    if (
      currentTarget.scrollTop + currentTarget.offsetHeight >=
      currentTarget.scrollHeight - 10 // this subtract is needed as there might be the pixel difference. we can probably consider when scroll is 90% of the height then load data
    ) {
      if (!fetchingPlans.value) {
        fetchingPlans.value = true
        await loadStripeProducts(routerParams)
        fetchingPlans.value = false
      }
    }
  }

  const onSearchStripePlan = async (e: string, routerParams: any) => {
    stripePlanSearchString.value = e
    await loadStripeProducts(routerParams)
  }

  const loadFunnelProduct = async routerParams => {
    if (!routerParams?.funnel_product_id) return

    const step = funnel.value?.steps?.find(
      step => step.id === routerParams?.step_id
    )

    if (step?.products?.length) {
      const product = step.products.find(
        product => product.id === routerParams?.funnel_product_id
      )

      if (!product) return
      paymentType.value = product.paymentType
      priceDisplayOverride.value = product.priceDisplay
      productDescription.value = product.productDescription
      trialPeriod.value = product.trialPeriod
      enableBumpProduct.value = product.bumpProduct
      productObj.value = {
        productName: product.productName,
        productCurrency: product.currencyPicked,
        productPrice: product.productPrice,
        selectedProduct:
          product.stripePlanTitle ?? (product.plan_id || product.planId),
        selectedMembershipOffer: product.offerId,
        cardAuthConfig: product.cardAuthConfig || {},
        upFrontFee: product.upfrontFee || {},
        numberOfPayments: product.numberOfPayments,
      }
      if (product.paymentType !== PRODUCT_TYPE.ONETIME) {
        selectedProduct.value = {
          label: product.stripePlanTitle ?? (product.plan_id || product.planId),
          product_id: product.product_id ?? product.productId,
          value: product.plan_id ?? product.planId,
          plan_id: product.plan_id ?? product.planId,
        }
      }
      if (
        product.cardAuthConfig &&
        product.cardAuthConfig.amount &&
        product.cardAuthConfig.currency
      ) {
        enableCardAuthCharge.value = true
      }
      enableUpFrontCost.value = product.upfrontFee ? true : false
      enableMembershipOffer.value = product.offerId ? true : false
    }
  }

  const saveV1Product = async (funnelIsWebsite, route) => {
    try {
      const { errors } = await root.value.getForm().validate()

      if (errors) return
      saving.value = true

      const product = {
        id: route?.params?.funnel_product_id ?? uuid(),
        paymentType: paymentType.value,
        productName: productObj.value.productName,
        priceDisplay: priceDisplayOverride.value,
        productDescription: productDescription.value || undefined,
        trialPeriod: trialPeriod.value,
        currencyPicked: productObj.value.productCurrency.toUpperCase(),
        productPrice: productObj.value.productPrice,
        product_id: selectedProduct.value.product_id,
        plan_id: selectedProduct.value.plan_id,
        bumpProduct: enableBumpProduct.value,
        ...(enableMembershipOffer.value && {
          offerId: productObj.value.selectedMembershipOffer,
        }),

        deleted: false,
        upfrontFee:
          productObj.value.upFrontFee.amount &&
          productObj.value.upFrontFee.currency
            ? {
                amount: productObj.value.upFrontFee.amount,
                currency: productObj.value.upFrontFee.currency,
                ...{ id: uuid() },
              }
            : undefined,
        cardAuthConfig:
          productObj.value.cardAuthConfig.amount &&
          productObj.value.cardAuthConfig.currency
            ? {
                amount: productObj.value.cardAuthConfig.amount,
                currency: productObj.value.cardAuthConfig.currency,
              }
            : undefined,
        numberOfPayments: productObj.value.numberOfPayments || undefined,
        stripePlanTitle: selectedProduct.value.label,
      }

      const details = pickBy(product, (v: any) => v !== null && v !== undefined)
      const stepToUpdate = funnel.value?.steps?.find(
        step => step.id === route?.params?.step_id
      )
      let newProducts = []

      // Very rare case
      if (!stepToUpdate) {
        saving.value = false
        console.error('Step not found!')
        return
      }

      stepToUpdate.products = stepToUpdate.products
        ? stepToUpdate.products?.map(product => {
            product.plan_id = product.plan_id ?? product.planId
            product.product_id = product.product_id ?? product.productId

            delete product.planId
            delete product.productId
            return product
          })
        : []

      if (route?.params?.funnel_product_id) {
        newProducts = stepToUpdate.products.map(product => {
          if (product.id === route?.params?.funnel_product_id) return details
          return product
        })
      } else newProducts = [...stepToUpdate.products, details]
      await FunnelServices.updateFunnelStep({
        funnelId: route?.params?.funnel_id,
        payload: {
          stepId: route?.params?.step_id,
          products: newProducts,
        },
      })

      setTimeout(() => {
        saving.value = false
        goToProducts(funnelIsWebsite, 1, route.params)
      }, 4000)
    } catch (error) {
      console.error('Error while creating v1 product', error)
      saving.value = false
    }
  }

  return {
    productObj,
    rules,
    root,
    fetchingPlans,
    saving,
    productType,
    errorMessage,
    selectedProduct,
    selectedPrice,
    priceDisplayOverride,
    products,
    productDescription,
    enableMembershipOffer,
    enableBumpProduct,
    membershipOffers,
    enableCardAuthCharge,
    paymentType,
    currencyOptions,
    v1ProductType,
    enableUpFrontCost,
    enableAuthorizeCard,
    trialPeriod,
    goToProducts,
    goToProductListPage,
    goToProductDetailPage,
    loadFunnelProduct,
    loadStripeProducts,
    saveV1Product,
    updateSelectedProduct,
    onDisableAuth,
    onDisableUpFrontCost,
    updatePaymentType,
    handleScroll,
    onSearchStripePlan,
    fetchFunnel,
  }
}
