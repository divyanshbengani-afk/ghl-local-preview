<script setup lang="ts">
  import { PRODUCT_ROUTES } from '@/helper/const'
  import { useVueI18n } from '@/plugin/vue-i18n'
  import { FunnelDomainServices } from '@/service/FunnelDomainService'
  import { ConnectedProduct, DOMAIN_HUB_CONNECTED_PRODUCT_TYPE } from '@/types/domain-hub'
  import { LinkExternal01Icon } from '@gohighlevel/ghl-icons/24/outline'
  import { renderIcon, UIButton, UIModal, UIModalHeader, UITable, UITextSmMedium } from '@gohighlevel/ghl-ui'
  import { startCase } from 'lodash'
  import { computed, h, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  const props = defineProps<{
    showModal: boolean
    selectedTab: string
    productConfig?: ConnectedProduct
  }>()

  const emit = defineEmits<{
    (e: 'onClose'): void
  }>()

  type tableData = {
    id: string
    name: string
    description?: string
    type: string
  }

  const limit = 5
  const page = ref(1)
  const t = useVueI18n()
  const route = useRoute()
  const router = useRouter()
  const locationId = route?.params?.location_id as string
  const isLoading = ref(false)
  const funnelDetails = ref([])
  const columns = [
    {
      key: 'name',
      title: t('domainHub.productConfig.columns.name'),
      width: '70%',
      render(rowData: tableData) {
        return [h(UITextSmMedium, null, { default: () => rowData.name }), h(UITextSmMedium, null, { default: () => rowData.description })]
      },
    },
    {
      key: 'actions',
      title: t('domainHub.productConfig.columns.actions'),
      width: '30%',
      render(rowData: tableData) {
        return h(
          UIButton,
          {
            id: 'domain-product-config-table-action',
            'data-testid': 'domain-product-config-table-action',
            type: 'default',
            text: true,
            onClick: () => configureProduct(rowData),
          },
          {
            default: () =>
              h('div', { class: 'flex gap-2 items-center' }, [
                h(UITextSmMedium, null, { default: () => t('configure') }),
                h(renderIcon(LinkExternal01Icon)),
              ]),
          }
        )
      },
    },
  ]

  const fetchFunnelByDomainId = async () => {
    try {
      isLoading.value = true
      const { data } = await FunnelDomainServices.getFunnelProductsById({
        locationId,
        domainId: props.productConfig?.meta?.connectedProductDomainId,
      })
      funnelDetails.value = data?.list ?? []
      if (props.selectedTab !== 'all') {
        funnelDetails.value = funnelDetails.value.filter(item => item.type === props.selectedTab)
      }
    } catch (e) {
      console.error(e)
    } finally {
      isLoading.value = false
    }
  }

  const structuredData = computed(() => {
    const data: Array<tableData> = []
    if (props.productConfig.product === DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.SITES) {
      funnelDetails.value.forEach((funnel: any) => {
        data.push({
          name: `${t('name')}: ${funnel.name}`,
          id: funnel.funnelId,
          description: `${t('type')} : ${startCase(funnel.type)}`,
          type: funnel.type,
        })
      })
    } else if (props.productConfig.product === DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.EMAIL_ISV) {
      data.push({
        name: `${t('name')}: ${props?.productConfig?.meta?.fromName || t('emailIsv.noNameProvided')}`,
        description: `${t('email')}: ${props?.productConfig?.meta?.fromEmail || t('emailIsv.noEmailProvided')}`,
        id: props.productConfig?._id,
        type: DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.EMAIL_ISV,
      })
    } else {
      data.push({
        name: props.productConfig?.domain,
        id: props.productConfig?._id,
        type: props.productConfig?.product,
      })
    }

    const start = (page.value - 1) * limit
    const end = start + limit

    return data.slice(start, end)
  })

  const totalPages = computed(() => {
    return Math.ceil(funnelDetails.value.length / limit)
  })

  const configureProduct = (data: tableData) => {
    if (data.type === DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.VIBE) {
      const projectId = props.productConfig?.meta?.projectId
      if (projectId) {
        const resolvedRoute = router.resolve({
          path: `/v2/location/${locationId}/vibe/projects/${projectId}`,
        })
        window.open(resolvedRoute.href, '_blank')
      }
      return
    }

    const routeName = PRODUCT_ROUTES[data.type]
    if (routeName) {
      const params = {
        location_id: locationId,
        funnel_id: data.id,
        blogId: data.id,
        wpId: props.productConfig?.meta?.wpId,
      }
      const query = data.type === DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.EMAIL_ISV ? { domain: props.productConfig.domain } : {}

      const resolvedRoute = router.resolve({
        name: routeName,
        params,
        query,
      })
      if (resolvedRoute) {
        window.open(resolvedRoute.href, '_blank')
      }
    } else {
      console.info(`Unknown type: ${data.type}`)
    }
  }

  watch(
    () => props.showModal,
    async value => {
      if (value && props.productConfig.product === DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.SITES) {
        fetchFunnelByDomainId()
      } else {
        funnelDetails.value = []
      }
    }
  )
</script>

<template>
  <UIModal
    :width="774"
    :show="showModal"
    @update:show="emit('onClose')"
    id="domain-product-config-modal"
    data-testid="domain-product-config-modal"
    role="dialog"
    aria-labelledby="domain-product-config-header-title"
    aria-describedby="domain-product-config-description"
  >
    <template #header>
      <UIModalHeader
        id="domain-product-config-header"
        data-testid="domain-product-config-header"
        type="primary"
        :title="productConfig.domain"
        @close="emit('onClose')"
      />
    </template>
    <template #default>
      <UITable
        id="domain-product-config-table"
        :columns="columns"
        :enableTextSearch="false"
        :loading="isLoading"
        :data="structuredData"
        :pageCount="totalPages"
        v-model:page="page"
        data-testid="domain-product-config-table"
      />
    </template>
  </UIModal>
</template>
