import { PAYPAL, STRIPE } from '@/helper/const'
import { Pencil02Icon, Trash01Icon } from '@gohighlevel/ghl-icons/24/outline'
import {
  renderIcon,
  UIActionDropdown,
  UITag,
  UITextXsMedium,
  UITooltip,
} from '@gohighlevel/ghl-ui'
import { computed, h, inject, ref } from 'vue'

import { useVueI18n } from '@/plugin/vue-i18n'
import { FunnelServices } from '@/service/FunnelService'
import { PaymentServices } from '@/service/PaymentService'
import dayjs from 'dayjs'
import { currency } from '../helper/currency_helper'

export const useFunnelProductsHelper = () => {
  const emitter = inject<any>('emitter')

  const t = useVueI18n()
  const selectedProduct = ref()
  const hasIntegrationConnected = ref()
  const defaultPaymentProvider = ref()
  const paymentMode = ref()
  const funnel = ref()
  const showDeleteModal = ref(false)
  const isEditFunnelProduct = ref(false)
  const isStripeConnected = ref(false)
  const isPaypalConnected = ref(false)

  const tableConfig = computed(() => {
    return [
      {
        title: `${t('common.productName')}`,
        key: 'name',
        render(row) {
          return h('div', { class: 'text-xs' }, [
            h('span', { class: 'font-medium' }, row.name),
            showDisabledBadge(row)
              ? renderFunnelProductTooltip(
                  h(
                    UITag,
                    { type: 'error', size: 'small', class: 'm-2' },
                    {
                      default: () => '?',
                    }
                  ),
                  disabledBadgeText(row)
                )
              : null,
            row.price && row.bumpProduct
              ? h(
                  UITag,
                  {
                    class: 'ml-2 text-xs',
                    type: 'warning',
                    size: 'small',
                  },
                  {
                    default: () => 'Bump',
                  }
                )
              : null,
          ])
        },
      },
      {
        title: `${t('common.internalProductId')}`,
        key: '_id',
        render(row) {
          return h(
            UITextXsMedium,
            {},
            {
              default: () => row._id,
            }
          )
        },
      },
      {
        title: `${t('common.amount')}`,
        key: 'price.amount',
        render(row) {
          return h(
            UITextXsMedium,
            {},
            {
              default: () =>
                row.price
                  ? `${currencyCode2Symbol(row.price.currency)} ${
                      row.price.amount
                    } ${row.price.currency}`
                  : '-',
            }
          )
        },
      },
      {
        title: `${t('common.type')}`,
        key: 'price.type',
        render(row) {
          return row.price
            ? h(
                UITag,
                {
                  class: 'w-24 flex justify-center',
                  type: 'success',
                  size: 'small',
                },
                {
                  default: () => `${t(`common.${row.price?.type}`)}`,
                }
              )
            : '-'
        },
      },
      {
        title: `${t('common.lastUpdated')}`,
        key: 'updatedAt',
        render(row) {
          return h(
            UITextXsMedium,
            {},
            {
              default: () => dayjs(row.updatedAt).format('YYYY-MM-DD'),
            }
          )
        },
      },
      {
        title: '',
        key: 'actions',
        render(row) {
          return h(
            UIActionDropdown,
            {
              options: generateRowActions(),
              onSelect: action =>
                dropDownFunnelProductActionChange(action, row),
              id: 'table1-drop',
            },
            {}
          )
        },
      },
    ]
  })

  const isWebsite = computed(() => {
    return funnel.value?.type === 'website' || funnel.value?.type === 'webinar'
  })

  const currencyCode2Symbol = (code: string) => {
    const symbol = currency[code.toUpperCase()]?.symbol
    return symbol || ''
  }

  const loadFunnel = async (funnel_id, locationConnectMode) => {
    try {
      const {
        data: { data },
      } = await FunnelServices.fetchFunnelById(funnel_id)

      funnel.value = data
      paymentMode.value =
        funnel.value.isLivePaymentMode !== undefined
          ? funnel.value.isLivePaymentMode
          : locationConnectMode
    } catch (error) {
      console.error(error)
    }
  }

  const fetchIntegrations = async (locationId: string) => {
    try {
      const mode = paymentMode.value ? 'live' : 'test'
      const { data } = await PaymentServices.getDefaultPaymentProvider({
        altId: locationId,
        altType: 'location',
        liveMode: mode === 'live',
      })
      defaultPaymentProvider.value = data?.defaultPaymentProvider

      const expressCheckout = data?.expressPaymentProvider
      isPaypalConnected.value =
        expressCheckout.provider === PAYPAL &&
        expressCheckout.providerConfig._id

      isStripeConnected.value =
        defaultPaymentProvider.value?.provider === STRIPE

      hasIntegrationConnected.value =
        isPaypalConnected.value ||
        Boolean(defaultPaymentProvider.value?.provider)
    } catch (error) {
      console.error(error)
    }
  }

  const getProductDisabledText = (funnelProduct: any) => {
    if (!funnelProduct.product)
      return 'Selected product deleted. Please re-select.'
    if (!funnelProduct.price) return 'Selected price deleted. Please re-select.'
    if (
      (isStripeConnected.value && !funnelProduct.product.stripe) ||
      (!defaultPaymentProvider.value &&
        isPaypalConnected &&
        !funnelProduct.product.paypal)
    )
      return 'Selected product not created in connected payment integration'
    if (
      (funnelProduct.price.type === 'recurring' &&
        isStripeConnected.value &&
        !funnelProduct.product.stripe) ||
      (!defaultPaymentProvider.value &&
        isPaypalConnected &&
        !funnelProduct.product.paypal)
    )
      return 'Selected price not created in connected payment integration'
    return false
  }

  const renderFunnelProductTooltip = (trigger, content) => {
    return h(
      UITooltip,
      {},
      {
        trigger: () => trigger,
        default: () => content,
      }
    )
  }

  const showDisabledBadge = funnelProduct => {
    if (funnel.value.orderFormVersion !== 2) return false
    return (
      hasIntegrationConnected.value === false ||
      getProductDisabledText(funnelProduct)
    )
  }

  const disabledBadgeText = funnelProduct => {
    return hasIntegrationConnected.value === false
      ? 'Please connect at least 1 payment integration'
      : getProductDisabledText(funnelProduct)
  }

  const generateRowActions = () => {
    return [
      {
        label: `${t('common.edit')}`,
        key: 'edit',
        icon: renderIcon(Pencil02Icon),
      },
      {
        label: `${t('common.delete')}`,
        key: 'delete',
        icon: renderIcon(Trash01Icon),
      },
    ]
  }

  const dropDownFunnelProductActionChange = (action, row) => {
    selectedProduct.value = row
    isEditFunnelProduct.value = false
    switch (action) {
      case 'edit': {
        isEditFunnelProduct.value = true
        emitter.emit('onClickEditProduct')
        break
      }
      case 'delete':
        showDeleteModal.value = true
        break
      default:
        break
    }
  }

  return {
    tableConfig,
    isWebsite,
    paymentMode,
    showDeleteModal,
    isEditFunnelProduct,
    isStripeConnected,
    selectedProduct,
    funnel,
    fetchIntegrations,
    loadFunnel,
  }
}
