import { getFunnelSourceType } from '@/helper/const'
import {
  Copy03Icon,
  Edit05Icon,
  Pencil01Icon,
  Settings01Icon,
  ShoppingBag02Icon,
  Trash01Icon,
} from '@gohighlevel/ghl-icons/24/outline'
import { computed, inject, ref } from 'vue'

import { useVueI18n } from '@/plugin/vue-i18n'
import { FunnelServices } from '@/service/FunnelService'
import { FunnelPage } from '@/types'
import { renderIcon } from '@gohighlevel/ghl-ui'
import { useRoute, useRouter } from 'vue-router'
import { useFunnelPagesHelper } from './useFunnelPagesHelper'

export const useWebsitePageHelper = props => {
  const router = useRouter()
  const emitter = inject<any>('emitter')
  const route = useRoute()

  const t = useVueI18n()

  const { importStepOrPageHelper } = useFunnelPagesHelper()
  const showCopiedCodeToolTip = ref(false)
  const fetchingFunnelPages = ref(false)
  const funnelPage = ref<FunnelPage>()
  const screenshotLoaded = ref(false)
  const cloningStep = ref(false)
  const cloningStepAcrossFunnels = ref(false)
  const showDropdown = ref(false)
  const showDeleteModal = ref(false)
  const showImportModal = ref(false)
  const importingPageIndex = ref(0)
  const importingWebPage = ref(false)
  const stepIdToImportInto = ref('')
  const showCloneFunnelStepModal = ref(false)
  const showEditPageModal = ref(false)
  const loading = ref(false)

  const options = [
    {
      label: `${t('common.editPage')}`,
      description: 'Description',
      key: 'edit',
      icon: renderIcon(Pencil01Icon),
    },
    {
      label: `${t('common.editInNewTab')}`,
      key: 'editInNewTab',
      icon: renderIcon(Edit05Icon),
    },
  ]

  const isStoreOrWebinarPage = computed(() => {
    if (props.step?.type === 'store' || props.step?.type === 'webinar')
      return true
    return false
  })

  const websiteCardOptions = computed(() => {
    const options = [
      {
        label: `${t('common.settings')}`,
        key: 'settings',
        icon: renderIcon(Settings01Icon),
      },
    ]

    if (!isStoreOrWebinarPage.value) {
      options.push(
        {
          label: `${t('common.clone')}`,
          key: 'clone',
          icon: renderIcon(Copy03Icon),
        },
        {
          label: `${t('common.products')}`,
          key: 'products',
          icon: renderIcon(ShoppingBag02Icon),
        },
        {
          label: `${t('common.delete')}`,
          key: 'delete',
          icon: renderIcon(Trash01Icon),
        }
      )
    }
    return options
  })

  const entityName = computed((): string => {
    return props.funnelIsWebsite
      ? `${t('common.website')}`
      : `${t('common.funnel')}`
  })

  const fetchFirstFunnelPage = () => {
    const { pages } = props.step
    const firstPage = pages && pages.length ? pages[0] : null
    if (firstPage) {
      fetchFunnelPage(firstPage)
    }
  }

  const fetchFunnelPage = async (pageId: string) => {
    try {
      fetchingFunnelPages.value = true
      const { data: page } = await FunnelServices.getFunnelPageById(pageId)
      funnelPage.value = page
    } catch (error) {
      console.error('error while fetching funnel page --> ', error)
    } finally {
      fetchingFunnelPages.value = false
    }
  }

  const _importStepOrPage = async ({
    funnelIdToImport,
    stepIdToImport,
    pageIndexToImport,
  }) => {
    stepIdToImportInto.value = props.step.id
    importStepOrPageHelper(
      funnelIdToImport,
      stepIdToImport,
      pageIndexToImport,
      props.funnel._id,
      props.step.id,
      importingPageIndex.value
    )
    importingWebPage.value = true
    showImportModal.value = false
  }

  const openBuilder = (pageId: string) => {
    if (pageId) {
      const currentPath = route?.path || ''
      const sourceType = getFunnelSourceType(currentPath)
      const query = sourceType ? { source: sourceType } : undefined
      router.push({
        name: 'page-builder-edit',
        params: {
          location_id: route?.params?.location_id,
          page_id: pageId,
        },
        query,
      })
    } else {
      alert(`${t('common.somethingWentWrong')}`)
    }
  }

  const showProducts = () => {
    if (props.funnel?.isStoreActive) {
      router.push({
        name: 'store_step_products',
        params: { step_id: props.step.id },
      })
    } else if (props.orderFormVersion === 2) {
      router.push({
        name: 'website_step_products',
        params: { step_id: props.step.id },
      })
    } else {
      router.push({
        name: 'website_products',
        params: { step_id: props.step.id },
      })
    }
    emitter.emit('onPageTabClick', 'products')
  }

  const onSelect = (val, page, step) => {
    switch (val) {
      case 'settings':
        emitter.emit('showEditPageModal', {
          ...page,
          url: step.url,
          name: step.name,
        })
        break
      case 'clone': {
        emitter.emit('setCurrentStepId', page.stepId)
        emitter.emit('toggleCloneFunnelModal', true)
        break
      }
      case 'products':
        showProducts()
        break
      case 'delete':
        emitter.emit('showDeleteStepModal', {
          step: props.step,
          funnelId: props.funnel._id,
          isFunnelWebsite: true,
        })
        break
      case 'edit': {
        const pageId = step?.pages[0] ?? null

        if (pageId) {
          openBuilder(pageId)
        }
        break
      }
      case 'editInNewTab': {
        const currentPath = route?.path || ''
        const sourceType = getFunnelSourceType(currentPath)
        const query = sourceType ? { source: sourceType } : undefined
        const path = router.resolve({
          name: 'page-builder-edit',
          params: {
            location_id: route?.params?.location_id,
            page_id: page?._id,
          },
          query,
        })
        window.open(path.href)
        break
      }
      default:
        break
    }
  }

  return {
    showCopiedCodeToolTip,
    fetchingFunnelPages,
    funnelPage,
    screenshotLoaded,
    cloningStep,
    cloningStepAcrossFunnels,
    showDropdown,
    showDeleteModal,
    showImportModal,
    importingPageIndex,
    importingWebPage,
    stepIdToImportInto,
    showCloneFunnelStepModal,
    options,
    websiteCardOptions,
    entityName,
    showEditPageModal,
    loading,
    isStoreOrWebinarPage,
    fetchFirstFunnelPage,
    _importStepOrPage,
    fetchFunnelPage,
    showProducts,
    onSelect,
  }
}
