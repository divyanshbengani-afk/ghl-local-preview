import { useVueI18n } from '@/plugin/vue-i18n'
import { FunnelServices } from '@/service/FunnelService'
import { ProductServices } from '@/service/ProductService'
import { debounce } from 'lodash'
import { computed, inject, ref } from 'vue'
import { useRouter } from 'vue-router'

export const useFunnelProductCreateHelper = () => {
  const t = useVueI18n()
  const router = useRouter()
  const emitter = inject<any>('emitter')
  const productObj = ref({
    productName: '',
    selectedPrice: '',
    selectedProduct: '',
    maxQuantity: 1,
    authorizeAmount: '',
  })
  const priceDisplayOverride = ref('')
  const products = ref<{ label: string; value: string }[]>([])
  const selectedProduct = ref({ label: '', value: '' })
  const selectedPrice = ref({ label: '', value: '' })

  const productsRawData = ref<any[]>([])
  const enableAdditionalOptions = ref(false)

  // Pagination state
  const productsPage = ref(1)
  const hasMoreProducts = ref(true)
  const isLoadingProducts = ref(false)
  const searchQuery = ref('')
  const currentLocationId = ref('')

  const bumpProduct = ref(false)
  const allowMultiplePurchase = ref(false)
  const saving = ref(false)
  const errorMessage = ref('')
  const productDescription = ref('')

  const root = ref()

  const productType = ref('mainProduct')
  const paymentType = ref('subscription')

  const rules = {
    selectedProduct: {
      required: true,
      trigger: ['input', 'blur'],
      message: t('common.productIsRequired'),
    },
    productName: {
      required: true,
      trigger: ['input', 'blur'],
      message: t('common.productNameIsRequired'),
    },
    selectedPrice: {
      required: true,
      trigger: ['input', 'blur'],
      message: t('common.priceIsRequired'),
    },
    numberOfPayments: {
      required: true,
      trigger: ['input', 'blur'],
      message: t('common.numberOfPaymentsIsRequired'),
    },
    maxQuantity: {
      required: productType.value === 'mainProduct',
      trigger: ['input', 'blur'],
      validator() {
        if (
          productType.value === 'mainProduct' &&
          (productObj.value.maxQuantity <= 0 ||
            productObj.value.maxQuantity > 999)
        ) {
          return new Error(t('common.productUnitsLimitError'))
        }
      },
    },
    selectedMembershipOffer: {
      required: true,
      trigger: ['input', 'blur'],
    },
    authorizeAmount: {
      required: true,
      trigger: ['input', 'blur'],
      validator() {
        if (Number(productObj.value.authorizeAmount) <= 0)
          return new Error(t('common.customAuthError'))
      },
    },
  }

  const prices = computed(() => {
    if (!selectedProduct.value && productsRawData.value.length) return []
    const product = productsRawData.value?.find(
      ({ _id }: any) => _id === selectedProduct.value.value
    )
    if (!product) return []
    return product.prices.map((price: any) => {
      return {
        label: price.name,
        value: price._id,
      }
    })
  })

  const getPayload = () => {
    return {
      name: productObj.value.productName,
      displayText: priceDisplayOverride.value,
      product: selectedProduct.value.value,
      price: selectedPrice.value.value,
      bumpProduct: productType.value === 'bumpProduct',
      quantity: {
        max:
          productType.value === 'mainProduct'
            ? productObj.value.maxQuantity
            : 1,
        allowMultiple:
          productType.value === 'mainProduct' && allowMultiplePurchase.value,
      },
      authorizeAmount: parseFloat(productObj.value.authorizeAmount) || 0,
    }
  }

  const saveFunnelProducts = async (locationId, funnelId, stepId) => {
    await FunnelServices.createFunnelProducts({
      locationId,
      funnel: funnelId,
      step: stepId,
      ...getPayload(),
    })
  }

  async function updateFunnelProducts(productId: string) {
    await FunnelServices.updateFunnelProducts(productId, {
      ...getPayload(),
    })
  }

  const loadFunnelProduct = async productId => {
    try {
      const { data } = await FunnelServices.findByFunnelProductId(productId)
      bumpProduct.value = data.bumpProduct
      productObj.value.productName = data.name
      productObj.value.maxQuantity = data.quantity?.max
      allowMultiplePurchase.value = data.quantity.allowMultiple
      priceDisplayOverride.value = data.displayText
      productObj.value.authorizeAmount = data.authorizeAmount
      productType.value = data.bumpProduct ? 'bumpProduct' : 'mainProduct'

      // Check if selected product is in current list
      let foundProduct = products.value.find(
        (p: any) => p.value === data.product
      )

      // If product not in list, fetch it separately and add to list
      if (!foundProduct && data.product && currentLocationId.value) {
        try {
          const { data: productData } = await ProductServices.listProducts({
            locationId: currentLocationId.value,
            productIds: [data.product],
            limit: 1,
            projectMinimalFields: true,
          })
          if (productData.products?.length) {
            const fetchedProduct = productData.products[0]
            productsRawData.value.unshift(fetchedProduct)
            products.value.unshift({
              label: fetchedProduct.name,
              value: fetchedProduct._id,
            })
            foundProduct = products.value[0]
          }
        } catch (err) {
          console.error('Error fetching selected product:', err)
        }
      }

      selectedProduct.value = foundProduct || { label: '', value: '' }
      selectedPrice.value = prices.value?.find(
        (price: any) => price.value === data.price
      ) || { label: '', value: '' }
      if (bumpProduct.value) enableAdditionalOptions.value = true
      productObj.value.selectedPrice = selectedPrice.value?.label
      productObj.value.selectedProduct = selectedProduct.value?.label
    } catch (error) {
      console.error(error)
    }
  }

  const goToProducts = (
    funnelIsWebsite,
    orderFormVersion,
    routerParams,
    funnelIsStore
  ) => {
    // Get step_id from query params as fallback
    const stepId =
      routerParams?.step_id || router.currentRoute?.value?.query?.step_id

    if (funnelIsStore) {
      router.push({
        name: 'store_step_products',
        params: { step_id: stepId },
      })
      emitter.emit('onPageTabClick', 'products')
    } else if (funnelIsWebsite) {
      if (orderFormVersion === 2) {
        router.push({
          name: 'website_step_products',
          params: { step_id: stepId },
        })
      } else {
        router.push({
          name: 'website_products',
          params: { step_id: stepId },
        })
      }
      emitter.emit('onPageTabClick', 'products')
    } else
      router.replace({
        name: 'funnel-step-products-v2',
        params: { ...routerParams, step_id: stepId },
      })
  }

  const updateSelectedProduct = e => {
    const product = products.value?.find(({ value }: any) => value === e)
    selectedProduct.value.label = product.label
    productObj.value.selectedProduct = selectedProduct.value.label
  }
  const updateSelectedPrice = e => {
    const product = prices.value?.find(({ value }: any) => value === e)
    selectedPrice.value.label = product.label
    productObj.value.selectedPrice = selectedPrice.value.label
    productObj.value.productName = selectedProduct.value.label
  }
  const goToProductDetailPage = () => {
    router.push({
      name: 'product-edit-v2',
      params: { id: selectedProduct.value.value },
    })
  }
  const goToProductListPage = () => {
    router.push({
      name: 'payments-products-v2',
    })
  }
  const handleChange = e => {
    productType.value = e.target.value
  }

  const loadProducts = async (
    routerParams: any,
    reset = false,
    search = ''
  ) => {
    if (!hasMoreProducts.value && !reset) return

    isLoadingProducts.value = true
    currentLocationId.value = routerParams?.location_id

    if (reset) {
      productsPage.value = 1
      productsRawData.value = []
      products.value = []
      hasMoreProducts.value = true
    }

    const limit = 100

    try {
      const params: any = {
        locationId: routerParams?.location_id,
        limit,
        offset: (productsPage.value - 1) * limit,
        projectMinimalFields: true,
      }

      if (search.trim()) {
        params.search = search.trim()
      }

      const { data } = await ProductServices.listProducts(params)
      const fetchedProducts = data.products || []

      const mappedProducts = fetchedProducts.map((product: any) => ({
        label: product.name,
        value: product._id,
      }))

      if (reset) {
        productsRawData.value = fetchedProducts
        products.value = mappedProducts
      } else {
        productsRawData.value.push(...fetchedProducts)
        products.value.push(...mappedProducts)
      }

      hasMoreProducts.value = fetchedProducts.length === limit

      if (reset && routerParams?.funnel_product_id) {
        await loadFunnelProduct(routerParams?.funnel_product_id)
      }
    } catch (error) {
      console.error('Error loading products:', error)
    } finally {
      isLoadingProducts.value = false
    }
  }

  const handleProductsScroll = async (e: Event, routerParams: any) => {
    const target = e.currentTarget as HTMLElement
    if (
      target.scrollTop + target.offsetHeight >= target.scrollHeight - 10 &&
      hasMoreProducts.value &&
      !isLoadingProducts.value
    ) {
      productsPage.value += 1
      await loadProducts(routerParams, false, searchQuery.value)
    }
  }

  const debouncedLoadProducts = debounce(
    async (routerParams: any, query: string) => {
      await loadProducts(routerParams, true, query)
    },
    300
  )

  const handleProductsSearch = (query: string, routerParams: any) => {
    searchQuery.value = query
    debouncedLoadProducts(routerParams, query)
  }

  const saveOrUpdateFunnelProduct = async (
    funnelProduct,
    funnelIsWebsite,
    orderFormVersion,
    routerParams,
    funnelIsStore
  ) => {
    const type = funnelProduct ? 'update' : 'save'
    const { errors } = await root.value.getForm().validate()

    if (!errors) {
      try {
        errorMessage.value = ''
        saving.value = true
        if (type === 'save')
          await saveFunnelProducts(
            routerParams.location_id,
            routerParams.funnel_id,
            routerParams.step_id
          )
        else await updateFunnelProducts(routerParams?.funnel_product_id)
        saving.value = false
        if (funnelIsWebsite)
          goToProducts(
            funnelIsWebsite,
            orderFormVersion,
            routerParams,
            funnelIsStore
          )
        else
          router.push({
            name: 'funnel_step_products',
            query: { step_id: routerParams.step_id },
          })
      } catch (error) {
        saving.value = false
        console.error(error)
        if (
          error?.response?.data?.message ===
          'Funnel step with multiple currency products are not allowed'
        ) {
          errorMessage.value = t('common.funnelProductCreateOrUpdateError')
        } else {
          errorMessage.value = t('common.somethingWentWrong2')
        }
      }
    }
  }

  return {
    productObj,
    rules,
    root,
    saving,
    allowMultiplePurchase,
    productType,
    errorMessage,
    selectedProduct,
    productsRawData,
    selectedPrice,
    priceDisplayOverride,
    products,
    prices,
    productDescription,
    paymentType,
    isLoadingProducts,
    hasMoreProducts,
    searchQuery,
    goToProducts,
    loadFunnelProduct,
    saveFunnelProducts,
    updateFunnelProducts,
    updateSelectedProduct,
    goToProductListPage,
    updateSelectedPrice,
    handleChange,
    goToProductDetailPage,
    saveOrUpdateFunnelProduct,
    loadProducts,
    handleProductsScroll,
    handleProductsSearch,
  }
}
