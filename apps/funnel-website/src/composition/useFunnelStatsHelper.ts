import { currency, currencyCode } from '@/helper/currency_helper'
import { Funnel, FunnelServices } from '@/service/FunnelService'
import { FUNNEL_TYPE, FunnelStep } from '@/types'
import { Stats, StepProducts } from '@/types/Stats'
import {
  Flag02Icon,
  Mail01Icon,
  ShoppingBag02Icon,
} from '@gohighlevel/ghl-icons/24/outline'
import { computed, h, inject, ref } from 'vue'

import FunnelStatDetails from '@/components/common/FunnelStatDetails.vue'
import FunnelStatsProducts from '@/components/common/FunnelStatsProducts.vue'
import { useVueI18n } from '@/plugin/vue-i18n'
import { StatsServices } from '@/service/StatServices'
import { UITag } from '@gohighlevel/ghl-ui'
import groupBy from 'lodash/groupBy'
import moment from 'moment'
import timezone from 'moment-timezone'
import { useRoute } from 'vue-router'

export const useFunnelStatsHelper = () => {
  const t = useVueI18n()
  const route = useRoute()
  const store = inject<any>('store')
  const locationId = route?.params?.location_id
  const totalStats = ref<Stats[]>([])
  const stepStats = ref<Stats[]>([])
  const fetchingFunnelStats = ref(false)
  const showDeleteModal = ref(false)
  const loading = ref(true)
  const deletingStats = ref(false)
  const funnelSteps = ref<FunnelStep>({})
  const stepProducts = ref<StepProducts>({})
  const symbol = ref('')
  const funnel = ref<Funnel>()
  const perPage = ref(10)
  const page = ref()
  const totalPages = ref(0)
  const endDate = moment().valueOf()
  const startDate = moment().subtract(1, 'months').valueOf()

  const dateRange = ref([startDate, endDate] as [number, number])

  const pageViewsHeader = h('div', [
    h('div', { class: 'p-2 text-center' }, `${t('common.pageView')}`),
    h('div', { class: 'flex text-center border-t border-blue-400' }, [
      h(
        'div',
        { class: 'py-2 px-1 w-1/2 border-r border-blue-400' },
        `${t('common.all')}`
      ),
      h(
        'div',
        { class: 'py-2 px-1 w-1/2 truncate', title: `${t('common.uniques')}` },
        `${t('common.uniques')}`
      ),
    ]),
  ])

  const optinsHeader = h('div', [
    h('div', { class: 'p-2 text-center' }, `${t('common.optins')}`),
    h('div', { class: 'flex text-center border-t border-blue-300' }, [
      h(
        'div',
        { class: 'py-2 px-1 w-1/2 border-r border-blue-300' },
        `${t('common.all')}`
      ),
      h('div', { class: 'py-2 px-1 w-1/2' }, `${t('common.rate')}`),
    ]),
  ])

  const salesHeader = h('div', [
    h('div', { class: 'p-2 text-center' }, `${t('common.sales')}`),
    h('div', { class: 'flex text-center border-t border-green-400' }, [
      h(
        'div',
        { class: 'py-2 px-1 w-1/2 border-r border-green-400' },
        `${t('common.orders')}`
      ),
      h(
        'div',
        { class: 'py-2 px-1 w-1/2 border-r border-green-400' },
        `${t('common.rate')}`
      ),
      h(
        'div',
        {
          class: 'py-2 px-1 w-1/2 truncate border-r border-green-400',
          title: 'Quantity',
        },
        `${t('common.quantity')}`
      ),
      h(
        'div',
        { class: 'py-2 px-1 w-1/2 border-r border-green-400' },
        `${t('common.amount')}`
      ),
      h(
        'div',
        {
          class: 'py-2 px-1 w-1/2 truncate',
          title: `${t('common.avgCartValue')}`,
        },
        `${t('common.avgCartValue')}`
      ),
    ]),
  ])

  const earningsHeader = h('div', [
    h('div', { class: 'p-2 text-center' }, `${t('common.earnings')}`),
    h('div', { class: 'flex text-center border-t border-emerald-300' }, [
      h(
        'div',
        { class: 'py-2 px-1 w-1/2 border-r border-emerald-300' },
        `${t('common.all')}`
      ),
      h(
        'div',
        { class: 'py-2 px-1 w-1/2 truncate', title: `${t('common.uniques')}` },
        `${t('common.uniques')}`
      ),
    ]),
  ])

  const commonColumns = [
    {
      title: pageViewsHeader,
      key: 'pageViewsAll',
      render(row) {
        return renderPageViews(row)
      },
    },
    {
      title: optinsHeader,
      key: 'optinsAll',
      render(row) {
        return renderOptins(row)
      },
    },
    {
      title: salesHeader,
      key: 'saleCount',
      render(row) {
        return renderSales(row)
      },
    },
    {
      title: earningsHeader,
      key: 'earningsPerPageViewAll',
      render(row) {
        return renderEarnings(row)
      },
    },
  ]

  const columnsHeading = [
    {
      type: 'expand',
      key: 'type',
      expandable: rowData =>
        isFunnelAndHasPages(rowData) || isWebsiteAndHasProducts(rowData),
      renderExpand: rowData => {
        return isWebsiteAndHasProducts(rowData)
          ? h(FunnelStatsProducts, {
              products: [
                ...rowData.pageStats[0].products,
                ...rowData.pageStats[0].bumpProducts,
              ],
              currencySymbol: symbol.value,
            })
          : h(FunnelStatDetails, {
              pageStats: rowData.pageStats,
              currencySymbol: symbol.value,
            })
      },
    },
    {
      title: '',
      key: 'funnelStepName',
      render(row) {
        return h('span', { class: 'flex items-center p-1 font-semibold' }, [
          h(Mail01Icon, {
            class: 'w-4 h-4 mr-2',
          }),
          h(
            'span',
            { class: 'line-clamp-2 w-36', title: row.funnelStepName },
            row.funnelStepName
          ),
        ])
      },
    },
    ...commonColumns,
  ]

  const stepColumnsHeading = [
    {
      type: 'expand',
      key: 'type',
      expandable: rowData => rowData.products && rowData.products.length,
      renderExpand: rowData => {
        return h(FunnelStatsProducts, {
          products: [...rowData.products, ...rowData.bumpProducts],
          currencySymbol: symbol.value,
        })
      },
    },
    {
      title: '',
      key: 'name',
      render(row) {
        return h('span', { class: 'flex p-1' }, [
          h(Flag02Icon, {
            class: `w-4 h-4 mr-2 ml-2 ${
              row.is_control && 'fill-black stroke-black'
            }`,
          }),
          h('span', { class: 'line-clamp-2 w-36', title: row.name }, row.name),
        ])
      },
    },
    ...commonColumns,
  ]

  const productsColumnHeading = [
    {
      type: 'expand',
      key: 'type',
      expandable: () => false,
      renderExpand: () => {
        return `empty`
      },
    },
    {
      title: '',
      key: 'name',
      render(row) {
        return h('span', { class: 'flex p-1 font-semibold' }, [
          h(ShoppingBag02Icon, {
            class: 'w-4 h-4 mr-2 ml-3',
          }),
          row.isBumpProduct
            ? h(
                UITag,
                {
                  class: 'ml-1 mr-2 text-xs',
                  type: 'warning',
                  size: 'small',
                },
                {
                  default: () => 'Bump',
                }
              )
            : null,
          h('span', { class: 'line-clamp-2 w-36', title: row.name }, row.name),
        ])
      },
    },
    ...commonColumns,
  ]

  const funnelId = computed((): string => {
    return route.params.funnel_id as string
  })

  const isWebsite = computed(() => {
    return (
      funnel.value?.type === FUNNEL_TYPE.WEBSITE ||
      funnel.value?.type === FUNNEL_TYPE.WEBINAR
    )
  })

  const renderPageViews = row => {
    return h('div', { class: 'flex text-center' }, [
      h('div', { class: 'py-2 px-1 w-1/2' }, row.pageViewsAll || '-'),
      h('div', { class: 'py-2 px-1 w-1/2' }, row.pageViewsUnique || '-'),
    ])
  }

  const renderOptins = row => {
    return h('div', { class: 'flex text-center' }, [
      h('div', { class: 'py-2 px-1 w-1/2' }, row.optinsAll || '-'),
      h(
        'div',
        { class: 'py-2 px-1 w-1/2' },
        row.optinsRate ? `${row.optinsRate.toFixed(2)}%` : '-'
      ),
    ])
  }

  const renderSales = row => {
    return h('div', { class: 'flex text-center' }, [
      h(
        'div',
        { class: 'py-2 px-1 w-1/2' },
        row.saleCount
          ? row.saleCount
          : !row.type || row.type === 'step'
          ? '-'
          : 0
      ),
      h(
        'div',
        { class: 'py-2 px-1 w-1/2' },
        row.saleRate ? `${row.saleRate.toFixed(2)}%` : '-'
      ),
      h('div', { class: 'py-2 px-1 w-1/2' }, row.quantity || '-'),
      h(
        'div',
        { class: 'py-2 px-1 w-1/2' },
        row.saleValue ? `${symbol.value}${row.saleValue.toFixed(2)}` : '-'
      ),
      h(
        'div',
        { class: 'py-2 px-1 w-1/2' },
        row.quantity && row.type !== 'product'
          ? `${symbol.value}${(row.saleValue / row.saleCount).toFixed(2)}`
          : '-'
      ),
    ])
  }

  const renderEarnings = row => {
    return h('div', { class: 'flex text-center' }, [
      h(
        'div',
        { class: 'py-2 px-1 w-1/2' },
        row.earningsPerPageViewAll
          ? `${symbol.value}${row.earningsPerPageViewAll}`
          : '-'
      ),
      h(
        'div',
        { class: 'py-2 px-1 w-1/2' },
        row.earningsPerPageViewUnique
          ? `${symbol.value}${row.earningsPerPageViewUnique}`
          : '-'
      ),
    ])
  }

  const isFunnelAndHasPages = row => {
    return !isWebsite.value && row.pageStats && row.pageStats.length
  }

  const isWebsiteAndHasProducts = row => {
    return (
      isWebsite.value && row?.pageStats && row?.pageStats[0]?.products.length
    )
  }

  const initializeData = async () => {
    const {
      data: { data },
    } = await FunnelServices.fetchFunnelById(funnelId.value)
    funnel.value = data
    funnel.value.steps.forEach(step => {
      if (!funnelSteps.value[step.id]) {
        funnelSteps.value[step.id] = step
      }
    })
    const location = await store.dispatch('locations/getById', locationId)

    const locationCurrency = location?.country
      ? currencyCode[location.country]
      : 'USD'
    symbol.value = currency[locationCurrency]
      ? currency[locationCurrency].symbol
      : '$'

    await loadFunnelProduct()
    await fetchFunnelStats()
  }

  const loadFunnelProduct = async () => {
    loading.value = true
    try {
      // Only for v2 funnels
      if (funnel.value.orderFormVersion === 2) {
        const { data } = await FunnelServices.listFunnelProductsByStep(
          funnel.value._id
        )
        stepProducts.value = groupBy(data.products, 'step')
      }
    } catch (error) {
      console.error(error)
    }
  }

  const resetFunnelEvents = async () => {
    try {
      deletingStats.value = true
      await StatsServices.resetFunnelStats({
        funnelId: funnel.value._id,
        locationId,
      })
      deletingStats.value = false
      showDeleteModal.value = false
      page.value = 1
      stepStats.value = []
      initializeData()
    } catch (error) {
      deletingStats.value = false
      showDeleteModal.value = false
      console.error(error)
    }
  }

  const populateStats = (stats: Array<object>, pages: Array<object>) => {
    totalStats.value = funnel.value.steps.reduce(
      (statsAgg: Array<object>, step: any) => {
        const stat: any = stats.find((s: any) => s.stepId === step.id)
        const { products: productsInStep } = step

        let populatedStat = {
          funnelStepName: step.name,
        }

        if (stat) {
          stat.key = stat.stepId
          stat.pageStats = stat.pageStats.map((pageStat, index) => {
            const page = pages.find(x => x._id === pageStat.pageId)
            const page_index = step.pages.indexOf(pageStat.pageId)
            if (pageStat.products) {
              // Populate main product and bump product stats data
              pageStat.products = pageStat.products.map((productStat: any) =>
                populateStatProducts(productStat, productsInStep, step, false)
              )
              pageStat.bumpProducts = pageStat.bumpProducts?.map(
                (productStat: any) =>
                  populateStatProducts(productStat, productsInStep, step, true)
              )
            } else {
              pageStat.products = []
            }

            return {
              key: `${pageStat.stepId}_${index}`,
              name: page.name,
              page_index, // To sort pages
              is_control: page_index === 0, // 0 => Control, 1 => Variation
              is_deleted: page.deleted,
              updated_ms: page.dateUpdated.valueOf(),
              products: isWebsite.value ? pageStat.products : null,
              ...pageStat,
            }
          })

          stat.pageStats = [
            ...stat.pageStats
              .filter(x => !x.is_deleted)
              .sort((first, second) => {
                return first.page_index - second.page_index
              }),
            ...stat.pageStats
              .filter(x => x.is_deleted)
              .sort((first, second) => {
                return second.updated_ms - first.updated_ms
              }),
          ]

          populatedStat = { ...stat, ...populatedStat }
        }

        const newStatsAgg = Array.from(statsAgg)
        newStatsAgg.push(populatedStat)

        return newStatsAgg
      },
      []
    )
    totalPages.value = Math.ceil(totalStats.value?.length / perPage.value)
    stepStats.value = totalStats.value.slice(page.value - 1, perPage.value)
    if (totalPages.value < page.value) {
      page.value = 1
    }
    loading.value = false
  }

  const populateStatProducts = (
    productStat: any,
    productsInStep: any,
    step: any,
    isBumpProduct: boolean
  ) => {
    let productName = '(Unnamed Product)'
    let isDeleted = false
    let productInPage
    if (funnel.value.orderFormVersion === 2) {
      productInPage = stepProducts.value[step.id]
      /*
          If step has multiple products then
          stepProducts.value[step.id] would be an array of all the products
          Filter the product from the array
        */
      if (Array.isArray(productInPage)) {
        productInPage = productInPage.find(
          (product: any) => product._id === productStat.id
        )
      }
    } else {
      productInPage = productsInStep.find(
        (product: any) => product.id === productStat.id
      )
    }
    if (productInPage) {
      const {
        productName: oldProductName,
        name: newProductName,
        deleted,
      } = productInPage
      productName = productStat.name?.length
        ? productStat.name
        : oldProductName || newProductName
      isDeleted = deleted
    }
    return {
      ...productStat,
      name: funnel.value.isStoreActive ? productStat.name : productName, // store products are not handled in funnel/website
      is_deleted: isDeleted,
      key: productStat.id,
      pageViewsAll: null,
      optinsAll: null,
      earningsPerPageViewAll: null,
      isBumpProduct:
        funnel.value.orderFormVersion === 2
          ? isBumpProduct
          : productInPage.bumpProduct,
    }
  }

  const fetchFunnelStats = async () => {
    fetchingFunnelStats.value = true
    try {
      const stats = await getFunnelStats()
      const { data: pages } = await FunnelServices.getFunnelPages({
        funnelId: funnel.value._id,
        locationId,
      })
      populateStats(stats, pages)
    } catch (error) {
      fetchingFunnelStats.value = true
      console.error('error while getting stats --> ', error)
    }
  }
  const getFunnelStats = async (): Promise<object[]> => {
    const funnelId = funnel.value._id
    const fromDate = moment(dateRange.value[0]).format('YYYY-MM-DD')
    let toDate: string
    if (!dateRange.value[1])
      toDate = moment(dateRange.value[0]).format('YYYY-MM-DD')
    else toDate = moment(dateRange.value[1]).format('YYYY-MM-DD')
    const { data } = await StatsServices.getFunnelStats({
      funnelId,
      fromDate,
      toDate,
      locationId: funnel.value.locationId,
    })
    return data
  }

  const pageChange = change => {
    page.value = change
    stepStats.value = totalStats.value.slice(
      (page.value - 1) * perPage.value,
      perPage.value * page.value
    )
  }

  const onChangeDate = (newDateRange: [number, number]) => {
    dateRange.value = newDateRange
    page.value = 1
    stepStats.value = []
  }

  const isFutureDate = (date: number) => {
    const currentDate = timezone()
      .tz(store?.state?.locations?.currentLocation?.timezone)
      .valueOf()
    return date > currentDate
  }
  return {
    stepStats,
    columnsHeading,
    stepColumnsHeading,
    productsColumnHeading,
    symbol,
    totalPages,
    dateRange,
    loading,
    deletingStats,
    showDeleteModal,
    initializeData,
    resetFunnelEvents,
    pageChange,
    onChangeDate,
    isFutureDate,
  }
}
