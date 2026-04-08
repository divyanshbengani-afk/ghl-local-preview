import * as json2csv from 'json2csv'

import { Funnel, FunnelServices, Order } from '@/service/FunnelService'
import { FunnelStep, OrderData, Product } from '@/types'
import { computed, h, inject, ref } from 'vue'

import config from '@/config'
import { currency } from '@/helper/currency_helper'
import { useVueI18n } from '@/plugin/vue-i18n'
import { UITextXsMedium } from '@gohighlevel/ghl-ui'
import axios from 'axios'
import dayjs from 'dayjs'
import moment from 'moment'
import { useRoute } from 'vue-router'

export const useFunnelSalesHelper = () => {
  const route = useRoute()
  const store = inject<any>('store')

  const t = useVueI18n()
  const endDate = moment().valueOf()
  const startDate = moment().subtract(1, 'months').valueOf()

  const locationId = ref(route.params.location_id as string)
  const orderData = ref<OrderData[]>([])

  const orders = ref<Order[]>([])
  const loading = ref(true)
  const products = ref<Product>()
  const csvDownloading = ref()
  const funnel = ref<Funnel>()
  const perPage = ref(10)
  const page = ref(1)
  const totalPages = ref(0)
  const dateRange = ref([startDate, endDate] as [number, number])

  const columnsHeading = [
    {
      title: `${t('common.customer')}`,
      key: 'customer.contact_name',
      render(row) {
        return h(
          UITextXsMedium,
          {},
          {
            default: () =>
              row.customer
                ? capitalize(row.customer.contact_name)
                : `${t('common.deleteContact')}`,
          }
        )
      },
    },
    {
      title: `${t('common.email')}`,
      key: 'customer.email',
      render(row) {
        return h(
          UITextXsMedium,
          {},
          {
            default: () =>
              row.customer
                ? row.customer.email
                : `${t('common.deleteContact')}`,
          }
        )
      },
    },
    {
      title: `${t('common.productName')}`,
      key: 'product.productName',
      render(row) {
        return h(
          UITextXsMedium,
          {},
          {
            default: () => row.product && capitalize(row.product.productName),
          }
        )
      },
    },
    {
      title: `${t('common.transactionId')}`,
      key: 'charge_id',
      render(row) {
        return h(
          UITextXsMedium,
          {},
          {
            default: () => row.charge_id,
          }
        )
      },
    },
    {
      title: `${t('common.amount')}`,
      key: 'amount',
      render(row) {
        return h(
          UITextXsMedium,
          {},
          {
            default: () => currencySymbol(row),
          }
        )
      },
    },
    {
      title: `${t('common.step')}`,
      key: 'stepName',
      render(row) {
        return h(
          UITextXsMedium,
          {},
          {
            default: () =>
              row.stepName && row.stepName.length > 10
                ? `${row.stepName.substring(0, 25)}...`
                : row.stepName,
          }
        )
      },
    },
    {
      title: `${t('common.purchaseDate')}`,
      key: 'date_added',
      render(row) {
        return h(
          UITextXsMedium,
          {},
          {
            default: () => dayjs(row.date_added).format('MMM DD, YYYY hh:mm A'),
          }
        )
      },
    },
  ]
  const funnelId = computed((): string => {
    return route.params.funnel_id as string
  })

  const funnelSteps = computed((): Array<{ [key: string]: any }> => {
    return funnel.value.steps
  })

  const currencySymbol = (order: any) => {
    const orderCurrency = order.currency
    if (!orderCurrency) return order.amount
    const currencySymbol = currency[orderCurrency.toUpperCase()].symbol
    return currencySymbol + order.amount
  }

  const extractContactFromResponse = (data: any) => {
    return data.hits.hits
      .map((contact: any) => contact._source)
      .reduce(
        (set: Array<{ [key: string]: any }>, contact: any) =>
          Object.assign(set, { [contact.tie_breaker_id]: contact }),
        {}
      )
  }

  const loadOrders = async () => {
    try {
      loading.value = true
      const fromDate = moment(dateRange.value[0]).format('YYYY-MM-DD')
      let toDate: string
      if (!dateRange.value[1]) {
        toDate = fromDate
      } else {
        toDate = moment(dateRange.value[1]).format('YYYY-MM-DD')
      }

      const {
        data: { data, count },
      } = await FunnelServices.getOrdersByLocation({
        locationId: locationId.value,
        funnelId: funnelId.value,
        startDate: fromDate,
        endDate: toDate,
        limit: perPage.value,
        skip: perPage.value * (page.value - 1),
      })
      totalPages.value = Math.ceil(count / perPage.value)
      if (totalPages.value < page.value) {
        page.value = 1
      }
      const contactIds = [] as string[]
      orders.value =
        data?.map(item => {
          contactIds.push(item.contactId)
          return item
        }) ?? []
      if (orders.value.length === 0) {
        orderData.value = []
        loading.value = false
        return
      }

      if (!Array.isArray(contactIds)) return

      await bootstrap(contactIds)
      return data
    } catch (err) {
      console.error(err)
      loading.value = false
      return []
    }
  }

  const bootstrap = async (contactIds: string[]) => {
    try {
      const ids = contactIds.reduce((acc, val) => acc + ',' + val)
      const { data } = await axios.get(
        `${config.BASE_URL}/search/contact_array`,
        {
          params: { location_id: locationId.value, contact_id: ids },
          headers: {
            Authorization: `Bearer ${store.state.auth.user.apiKey}`,
            'token-id': await window.getToken(),
          },
        }
      )
      const contacts = extractContactFromResponse(data)
      const steps = {} as { [key: string]: FunnelStep }
      funnelSteps.value.map(step => (steps[step.id] = step))
      orderData.value = []
      orders.value.map((order: Order) => {
        if (!steps[order.stepId]) return
        const customer = contacts[order.contactId]

        const product = products.value[order.productId]
        orderData.value.push({
          ...order,
          date_added: order.dateAdded,
          charge_id: order.chargeId,
          customer,
          product,
          stepName: steps[order.stepId].name || '',
        })
      })
      loading.value = false
    } catch (error) {
      loading.value = false
      console.error(error)
    }
  }

  const fetchProductDetails = async () => {
    const {
      data: { data },
    } = await FunnelServices.fetchFunnelById(funnelId.value)
    funnel.value = data
    let productsList = []
    productsList = funnel.value.steps
      .map(step => step.products)
      .filter(a => a)
      .reduce((products, product) => [...products, ...product], [])
    products.value = productsList.reduce(
      (obj, item) => ((obj[item.id] = item), obj),
      {}
    )
  }

  const downloadFile = csv => {
    const filename = `order.csv`
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const navigator = '' as any
    if (navigator.msSaveBlob) {
      navigator.msSaveBlob(blob, filename)
    } else {
      const link = document.createElement('a')
      if (link.download !== undefined) {
        // Browsers that support HTML5 download attribute
        const url = URL.createObjectURL(blob)
        link.setAttribute('href', url)
        link.setAttribute('download', filename)
        link.style.visibility = 'hidden'
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
      }
    }
  }

  const downloadToCsv = () => {
    csvDownloading.value = true
    const downloadData = orderData.value
      .map((order: any) => {
        return {
          customer: capitalize(
            order?.customer?.contact_name || 'DELETED CONTACT'
          ),
          email: order?.customer?.email || 'DELETED CONTACT',
          product_name: order?.product?.productName || '',
          transaction_id: order?.charge_id,
          amount: order?.amount,
          purchase_date: formatDate(order.date_added),
        }
      })
      .filter(x => x)

    const fields: Array<string | { label: string; value: string }> = [
      { label: 'Customer', value: 'customer' },
      { label: 'Email', value: 'email' },
      { label: 'Product Name', value: 'product_name' },
      { label: 'Transaction Id', value: 'transaction_id' },
      { label: 'Amount', value: 'amount' },
      { label: 'Purchase Date', value: 'purchase_date' },
    ]
    const json2csvParser = new json2csv.Parser({ fields })
    const csv = json2csvParser.parse(downloadData)

    downloadFile(csv)
    csvDownloading.value = false
  }
  const capitalize = (value: string) => {
    if (!value) return ''
    value = value.toString()
    return value.charAt(0).toUpperCase() + value.slice(1)
  }
  const formatDate = (value: number) => {
    if (!value) return ''
    return moment(value).format('LLL')
  }

  const pageChange = change => {
    page.value = change
    loadOrders()
  }
  return {
    orderData,
    dateRange,
    funnel,
    totalPages,
    loading,
    columnsHeading,
    csvDownloading,
    capitalize,
    loadOrders,
    formatDate,
    downloadToCsv,
    fetchProductDetails,
    pageChange,
  }
}
