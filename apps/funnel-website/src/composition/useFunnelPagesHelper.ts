import config from '@/config'
import { getSourceQueryFromPath } from '@/helper/utils'
import { useVueI18n } from '@/plugin/vue-i18n'
import {
  CreateStepAndPage,
  Funnel,
  FunnelServices,
  Step,
} from '@/service/FunnelService'
import { ProductServices } from '@/service/ProductService'
import { FUNNEL_TYPE, FunnelLookupType, FunnelPage, FunnelStep } from '@/types'
import { unwrapValue } from '@platform-ui/vue-compat-utils'
import dayjs from 'dayjs'
import { v4 as uuid } from 'uuid'
import { inject, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

export const useFunnelPagesHelper = () => {
  const router = useRouter()
  const route = useRoute()
  const store = inject<any>('store')
  const emitter = inject<any>('emitter')

  const funnel = ref<Funnel>()
  const t = useVueI18n()

  const locationId = ref(unwrapValue(router?.currentRoute)?.params?.location_id)
  const pageSettingsModalShown = ref(false)
  const funnelPageToEdit = ref<FunnelPage>({})
  const addPageVariationModalShown = ref(false)
  const currentLocationId = ref('')
  const screenshotLoaded = ref(false)
  const errorInEditingPage = ref(false)
  const showDeleteModal = ref(false)
  const confirmingNewSplit = ref(false)
  const confirmingAdditionalRoutes = ref(false)
  const updatingSplit = ref(false)
  const stats = ref({})
  const creatingVariation = ref(false)
  const loadingStats = ref(true)
  const additionalRoutes = ref([])
  const cloningControlPage = ref(false)
  const showControlPageToolTip = ref(false)
  const showVariationPageToolTip = ref(false)
  const importingPageIndex = ref<number>(0)
  const importingFunnelStep = ref(false)
  const funnelId = ref(unwrapValue(router?.currentRoute)?.params?.funnel_id)
  const editingPage = ref(false)
  const showEditPageModal = ref(false)
  const pageToEdit = ref<FunnelPage>()
  const refreshFunnelPage = ref(false)
  const showNewStepModal = ref(false)
  const funnelDomain = ref('')

  const fetchFunnel = async () => {
    const {
      data: { data },
    } = await FunnelServices.fetchFunnelById(funnelId.value)

    funnel.value = data
    funnelDomain.value = await getFunnelDomain(data.domainId)
  }

  const storeRoutes = isV2SideBarEnabled => [
    {
      path_name: isV2SideBarEnabled ? 'store-pages-v2' : 'store_pages',
      text: `${t('store.pages')}`,
      id: 'pages',
    },
    {
      path_name: isV2SideBarEnabled
        ? 'store-product-select-v2'
        : 'store_product_select',
      text: `${t('common.products')}`,
      id: 'product-select',
    },
    {
      path_name: isV2SideBarEnabled ? 'store-stats-v2' : 'store_stats',
      text: `${t('common.stats')}`,
      id: 'stats',
    },
    {
      path_name: isV2SideBarEnabled ? 'store-sales-v2' : 'store_sales',
      text: `${t('common.sales')}`,
      id: 'sales',
    },
    {
      path_name: isV2SideBarEnabled ? 'store-security-v2' : 'store_security',
      text: `${t('Security')}`,
      id: 'security',
    },
    {
      path_name: 'store-events-v2',
      text: `${t('common.events')}`,
      id: 'events',
    },
    {
      path_name: isV2SideBarEnabled ? 'store-settings-v2' : 'store_settings',
      text: `${t('common.settings')}`,
      id: 'settings',
    },
  ]

  const websiteRoutes = isV2SideBarEnabled => [
    {
      path_name: isV2SideBarEnabled ? 'website-pages-v2' : 'website_pages',
      text: `${t('website.pages')}`,
      id: 'pages',
    },
    {
      path_name: isV2SideBarEnabled ? 'website-stats-v2' : 'website_stats',
      text: `${t('common.stats')}`,
      id: 'stats',
    },
    {
      path_name: isV2SideBarEnabled ? 'website-sales-v2' : 'website_sales',
      text: `${t('common.sales')}`,
      id: 'sales',
    },
    {
      path_name: isV2SideBarEnabled
        ? 'website-security-v2'
        : 'website_security',
      text: `${t('Security')}`,
      id: 'security',
    },
    {
      path_name: 'website-events-v2',
      text: `${t('common.events')}`,
      id: 'events',
    },
    {
      path_name: isV2SideBarEnabled
        ? 'website-settings-v2'
        : 'website_settings',
      text: `${t('common.settings')}`,
      id: 'settings',
    },
  ]

  const funnelRoutes = isV2SideBarEnabled => [
    {
      path_name: isV2SideBarEnabled ? 'funnel-steps-v2' : 'funnel_steps',
      text: `${t('funnel.steps')}`,
      id: 'steps',
    },
    {
      path_name: isV2SideBarEnabled ? 'funnel-stats-v2' : 'funnel_stats',
      text: `${t('common.stats')}`,
      id: 'stats',
    },
    {
      path_name: isV2SideBarEnabled ? 'funnel-sales-v2' : 'funnel_sales',
      text: `${t('common.sales')}`,
      id: 'sales',
    },
    {
      path_name: isV2SideBarEnabled ? 'funnel-security-v2' : 'funnel_security',
      text: `${t('Security')}`,
      id: 'security',
    },
    {
      path_name: 'funnel-events-v2',
      text: `${t('common.events')}`,
      id: 'events',
    },
    {
      path_name: isV2SideBarEnabled ? 'funnel-settings-v2' : 'funnel_settings',
      text: `${t('common.settings')}`,
      id: 'settings',
    },
  ]

  const webinarRoutes = isV2SideBarEnabled => [
    {
      path_name: isV2SideBarEnabled ? 'webinar-pages-v2' : 'webinar_pages',
      text: `${t('website.pages')}`,
      id: 'pages',
    },
    {
      path_name: isV2SideBarEnabled ? 'webinar-stats-v2' : 'webinar_stats',
      text: `${t('common.stats')}`,
      id: 'stats',
    },
    {
      path_name: isV2SideBarEnabled ? 'webinar-sales-v2' : 'webinar_sales',
      text: `${t('common.sales')}`,
      id: 'sales',
    },
    {
      path_name: isV2SideBarEnabled
        ? 'webinar-security-v2'
        : 'webinar_security',
      text: `${t('Security')}`,
      id: 'security',
    },
    {
      path_name: 'webinar-events-v2',
      text: `${t('common.events')}`,
      id: 'events',
    },
    {
      path_name: isV2SideBarEnabled
        ? 'webinar-settings-v2'
        : 'webinar_settings',
      text: `${t('common.settings')}`,
      id: 'settings',
    },
  ]

  const getRouteLinks = (funnel: Funnel, isV2SideBarEnabled) => {
    if (!funnel) return []
    let routesConfig = funnelRoutes(isV2SideBarEnabled)

    switch (funnel.type) {
      case FUNNEL_TYPE.WEBSITE:
        if (funnel.isStoreActive) {
          routesConfig = storeRoutes(isV2SideBarEnabled)
        } else {
          routesConfig = websiteRoutes(isV2SideBarEnabled)
        }
        break
      case FUNNEL_TYPE.WEBINAR:
        routesConfig = webinarRoutes(isV2SideBarEnabled)
        break
      default:
        break
    }

    const routes = routesConfig
      .map(route => {
        return {
          name: route.path_name,
          params: {
            funnel_id: funnel._id,
            location_id: store.state.locations.currentLocation.id,
          },
          text: route.text,
          id: route.id,
        }
      })
      .filter(x => x)
    return routes
  }

  const addNewFunnelPageLookup = async (
    funnelPage: FunnelPage,
    funnelDomain: string,
    funnelId: string
  ) => {
    // TAG: LOOKUPS
    if (!funnelDomain) return

    const newLookupPayload = {
      type: FunnelLookupType.Page,
      typeId: funnelPage._id,
      path: funnelPage.url,
      funnelId: funnelId,
      locationId: locationId.value,
      domain: funnelDomain,
    }

    await FunnelServices.createFunnelLookup(newLookupPayload)
  }

  const cloneControlPage = async (
    funnelPage: FunnelPage,
    funnelStep: Step,
    domainName: string,
    alreadyExistingVariationPageId: string,
    domainId: string
  ) => {
    cloningControlPage.value = true
    creatingVariation.value = true
    let pageId = ''
    try {
      const params = {
        locationId: funnelPage.locationId,
        stepName: funnelStep.name,
        pageId: funnelPage._id,
        domainName,
        alreadyExistingVariationPageId,
      }
      const { data } = await FunnelServices.cloneControlPage(params)
      pageId = data.pageId
    } catch (error) {
      console.error(error)
      alert(error?.response?.data?.message)
      cloningControlPage.value = false
      creatingVariation.value = false
      return
    }
    setTimeout(async () => {
      const { data: page } = await FunnelServices.getFunnelPageById(pageId)
      await addFunnelPageToStep({
        page,
        step: funnelStep,
        domainId,
      })
      setTimeout(() => {
        emitter.emit('refreshFunnelPage')
        cloningControlPage.value = false
        creatingVariation.value = false
      }, 4000)
    }, 4000)
  }

  const createVariationPage = async (
    funnelStep: FunnelStep,
    domainName: string
  ) => {
    creatingVariation.value = true
    const {
      data: { page },
    } = await FunnelServices.createPage({
      step: funnelStep,
      domainName,
      funnelId: funnelId.value,
    })
    setTimeout(async () => {
      const { data: funnelPage } = await FunnelServices.getFunnelPageById(
        page._id
      )
      await addFunnelPageToStep({
        page: funnelPage,
        step: funnelStep,
      })
      const query = getSourceQueryFromPath(route?.path || '')
      router.push({
        name: 'page-builder-edit',
        params: {
          location_id: locationId.value,
          page_id: funnelPage._id,
        },
        query,
      })
    }, 4000)
    return page
  }

  const importStepOrPageHelper = async (
    funnelIdToImport: string,
    stepIdToImport: string,
    pageIndexToImport: number,
    funnelId: string,
    stepIdToImportInto: string,
    pageIndexToImportInto: number
  ) => {
    try {
      emitter.emit('importingFunnelStep')
      await FunnelServices.cloneFunnelStep({
        stepId: stepIdToImport,
        funnelId: funnelId,
        funnels: [funnelId],
        locationId: unwrapValue(router.currentRoute)?.params?.location_id,
        userId: store.state.user.user.id,
        stepIdToImportInto: stepIdToImportInto,
        pageIndexToImportInto: pageIndexToImportInto.toString(),
        pageIndexToImport: pageIndexToImport.toString(),
        funnelIdToImport: funnelIdToImport,
      })
      setTimeout(() => emitter.emit('refreshFunnelPage'), 3000)
    } catch (error) {
      alert(t('common.somethingWentWrong'))
      console.error('error while importing step --> ', error)
    }
  }

  const getValidFunnelLookupUrl = (url = '') => {
    if (!url || !url.length) {
      throw new Error(`Invalid URL for funnel lookup --> ${url}`)
    }

    if (url.startsWith('/')) return url

    return `/${url}`
  }

  const getFunnelDomain = async (domainId: string): Promise<string> => {
    if (!domainId) return ''
    const {
      data: { domains },
    } = await FunnelServices.getDomains(locationId.value)

    const domain = domains.find(d => d.id === domainId)
    return domain ? domain.url : ''
  }

  const declareWinner = async (
    winnerPage: FunnelPage,
    controlPage: FunnelPage,
    variationPage: FunnelPage,
    funnelStep: Step,
    funnelId: string
  ) => {
    try {
      if (!confirm(t('funnel.declareWinnerAlert'))) {
        return false
      }

      let pageIdToArchive
      if (winnerPage._id === controlPage._id) {
        // control page declared winner
        pageIdToArchive = variationPage._id
      } else {
        // variation page declared winner
        pageIdToArchive = controlPage._id
      }

      const updatedFunnelStep = {
        pages: funnelStep.pages,
      } as FunnelStep
      updatedFunnelStep.pages.splice(
        updatedFunnelStep.pages.indexOf(pageIdToArchive),
        1
      )
      updatedFunnelStep.split = false
      updatedFunnelStep.control_traffic = 100
      updatedFunnelStep.additional_routes = []
      updatedFunnelStep.route_all_requests = false
      updatedFunnelStep.split_ended_at = dayjs().format(
        'MMMM D, YYYY [at] h:mm:ss A [UTC]Z'
      )
      emitter.emit('showLoader', true)
      await FunnelServices.updateFunnelAndPage({
        funnelId,
        locationId: locationId.value,
        archivePageId: pageIdToArchive,
        stepId: funnelStep.id,
        funnelStepDetails: { stepId: funnelStep.id, ...updatedFunnelStep },
      })
      setTimeout(() => emitter.emit('refreshFunnelPage'), 4000)
    } catch (error) {
      console.error('Error: ', error)
      if (
        error?.response?.data?.message ===
        'Cannot delete the only page in a step'
      ) {
        emitter.emit('hideDeleteModal')
        emitter.emit('refreshFunnelPage')
      } else {
        alert(t('common.somethingWentWrong'))
      }
    }
  }

  const deleteFunnelStep = async (payload: {
    step: Step
    funnelId: string
    isFunnelWebsite: boolean
  }) => {
    const { step, funnelId } = payload
    try {
      await FunnelServices.deleteFunnelStep({ funnelId, stepId: step.id })
      setTimeout(() => {
        emitter.emit('hideDeleteModal')
        emitter.emit('refreshFunnelPage', {
          openFirstStep: !payload.isFunnelWebsite,
        })
      }, 4000)
    } catch (error) {
      console.error('Error while deleting step --> ', error)
    }
  }

  const processCloningStep = async ({
    params,
    funnelId,
    stepToClone,
    funnelIsWebsite,
  }) => {
    let withinSameFunnelFlag = false
    let stepId = ''
    let cloneStepToFunnels = []
    let locationOfFunnel = unwrapValue(router.currentRoute)?.params?.location_id

    if (!params) {
      cloneStepToFunnels = [funnelId]
      withinSameFunnelFlag = true
    } else {
      const { funnelIds, locationId } = params
      cloneStepToFunnels = funnelIds
      locationOfFunnel = locationId
    }

    try {
      const { data } = await FunnelServices.cloneFunnelStep({
        stepId: stepToClone.id,
        funnelId: funnelId,
        funnels: cloneStepToFunnels,
        locationId: locationOfFunnel,
        userId: store.state.user.user.id,
      })
      if (withinSameFunnelFlag) {
        stepId = data?.data?.stepIds?.[0]
      }
    } catch (error) {
      alert(t('common.somethingWentWrong'))
      console.error('error while cloning step --> ', error)
    } finally {
      if (stepId && !funnelIsWebsite) {
        router.push({
          name: 'funnel-steps-v2',
          params: {
            step_id: stepId,
            location_id: locationId.value,
            funnel_id: funnelId,
          },
        })
      }
      setTimeout(() => {
        emitter.emit('refreshFunnelPage')
        emitter.emit('toggleCloneFunnelModal', false)
      }, 4000)
    }
  }

  const openFunnelStep = (stepId: string) => {
    router.push({
      name: 'funnel_steps',
      params: {
        step_id: stepId,
        funnel_id: funnelId.value,
        location_id: locationId.value,
      },
    })
  }

  const updateFunnelStep = async ({
    stepId,
    name,
    url,
    domainId,
    products,
    funnel,
  }: {
    stepId: string
    name: string
    url: string
    domainId: string
    products?: string[]
    funnel: Funnel
  }) => {
    try {
      const {
        data: { data: funnelStep },
      } = await FunnelServices.getFunnelStepById({
        funnelId: funnelId.value,
        stepId,
      })

      if (funnelStep) {
        const domainName = await getFunnelDomain(domainId)
        const newStepUrl = url || funnelStep.url
        funnelStep.name = name
        if (products && products.length) {
          console.log('products 2', products)
          await validateFunnelStepProducts(funnel, products)
        }
        await FunnelServices.updateFunnelStep({
          funnelId: funnelId.value,
          payload: {
            stepId,
            name,
            url: newStepUrl,
            domainName,
            products,
          },
        })

        await updateFunnelPageName(funnelStep)
      }
    } catch (error) {
      console.error('Error while updating Funnel step!', error)
    }
  }
  const updateFunnelPageName = async (funnelStep: FunnelStep) => {
    try {
      const { pages } = funnelStep
      if (pages && pages.length) {
        await FunnelServices.updateFunnelPage({
          pageId: pages[0],
          payload: { name: funnelStep.name },
        })

        setTimeout(() => emitter.emit('refreshFunnelPage'), 4000)
      }
    } catch (error) {
      console.error(error)
    }
  }

  const addFunnelPageToStep = async ({
    page,
    step,
    domainId,
  }: {
    page: FunnelPage
    step: Step
    domainId: string
  }) => {
    try {
      const pageId = page._id
      const { pages } = step
      let newPages
      if (pages) {
        newPages = [...pages, pageId]
      } else {
        newPages = [pageId]
      }

      step.pages = newPages

      await FunnelServices.updateFunnelStep({
        funnelId: funnelId.value,
        payload: { stepId: step.id, pages: newPages },
      })

      const domain = await getFunnelDomain(domainId)

      await addNewFunnelPageLookup(page, domain, funnelId.value)
    } catch (error) {
      console.error('Error while adding page to step', error)
    }
  }

  const stepsReordered = async (steps: Step[]) => {
    const newSteps = steps
      .map((step, index) => {
        step.sequence = index + 1
        return step
      })
      .sort((a, b) => a.sequence - b.sequence)

    await FunnelServices.updateFunnel({
      funnelId: funnelId.value,
      payload: { steps: newSteps },
    })
  }

  const addNewStep = async (
    stepDetails: any,
    funnelIsWebsite: boolean,
    funnel: Funnel
  ) => {
    try {
      const { name, url, cfUrl, type, domainId, cfDownloadUrl, products, key } =
        stepDetails
      // Create a funnel step
      const stepId = uuid()

      const newFunnelStep: FunnelStep = {
        id: stepId,
        name,
        url,
        pages: [],
        type,
        split: false,
        control_traffic: 100,
      }

      if (products && products.length > 0) {
        newFunnelStep.products = products
        newFunnelStep.key = key
      }

      const createStepAndPagePostData: CreateStepAndPage = {
        step: newFunnelStep,
        funnelId: funnelId.value,
      }
      if (domainId) createStepAndPagePostData.domainId = domainId
      if (cfUrl) createStepAndPagePostData.cfUrl = cfUrl
      if (cfDownloadUrl) createStepAndPagePostData.cfDownloadUrl = cfDownloadUrl

      await validateFunnelStepProducts(funnel, products)

      let page
      if (stepDetails.key === 'store-custom-product-detail') {
        const data = await FunnelServices.createCustomProductDetailStep({
          locationId: locationId.value,
          ...createStepAndPagePostData,
        })
        page = data.data.page
      } else {
        const data = await FunnelServices.createStepAndPage(
          createStepAndPagePostData
        )
        page = data.data.page
      }

      if (cfUrl) {
        emitter.emit('closeAddNewStepModal')
        const query = getSourceQueryFromPath(route?.path || '')
        router.push({
          name: 'page-builder-edit',
          params: {
            location_id: locationId.value,
            page_id: page._id,
          },
          query,
        })
        return
      }

      setTimeout(() => {
        emitter.emit('refreshFunnelPage')
        if (funnelIsWebsite) return
        router.push({
          name: 'funnel_steps',
          params: { step_id: newFunnelStep.id },
        })
      }, 3000)
    } catch (error) {
      emitter.emit('closeAddNewStepModal')
      console.error('Error while adding new step => ', error)
      return error
    }
  }

  const getPreviewUrl = (page: FunnelPage, funnelDomain: string): string => {
    let host
    if (config.mode === 'development') {
      host = 'http://localhost:3344'
    } else {
      host = `https://${window.location.hostname}`
    }

    if (!funnelDomain) {
      return `${host}/v2/preview/${page._id}`
    }

    const url = `https://${funnelDomain}${page.url}`
    return url
  }

  const navigateToBuilderPage = (pageId: string) => {
    const query = getSourceQueryFromPath(route?.path || '')
    router.push({
      name: 'page-builder-edit',
      params: {
        location_id: route.params.location_id,
        page_id: pageId,
      },
      query,
    })
  }

  const updateFunnelPageLookup = async (funnelPage: FunnelPage) => {
    try {
      const {
        data: { data: lookup },
      } = await FunnelServices.getLookupByTypeId(funnelPage._id)
      const path = getValidFunnelLookupUrl(funnelPage.url)
      await FunnelServices.updateFunnelLookup({
        lookupId: lookup._id,
        payload: { path },
      })
    } catch (err) {
      await addNewFunnelPageLookup(
        funnelPage,
        funnelPage.domain,
        funnelId.value
      )
    }
  }

  const updateFunnelPage = async (
    updates: { name: string; url: string },
    funnelPageToEdit: FunnelPage,
    domainId: string,
    funnelIsWebsite: boolean
  ) => {
    try {
      const { name, url } = updates
      let newFunnelPageUrl = url
      editingPage.value = true
      const domain = await getFunnelDomain(domainId)

      if (funnelIsWebsite) {
        const {
          data: { data: funnelStep },
        } = await FunnelServices.getFunnelStepById({
          funnelId: funnelId.value,
          stepId: funnelPageToEdit.stepId,
        })

        if (funnelStep) {
          funnelStep.name = name
          await FunnelServices.updateFunnelStep({
            funnelId: funnelId.value,
            payload: {
              stepId: funnelPageToEdit.stepId,
              name,
            },
          })
        }
      }

      if (funnelPageToEdit.url !== url && domain) {
        const {
          data: { uniqueUrl },
        } = await FunnelServices.getUniqueFunnelStepOrPageUrl({
          name,
          path: url,
          type: 'page',
          domain,
        })

        newFunnelPageUrl = uniqueUrl
        await updateFunnelPageLookup({
          _id: funnelPageToEdit._id,
          url: newFunnelPageUrl,
          domain: domain,
        })
      }

      await FunnelServices.updateFunnelPage({
        pageId: funnelPageToEdit._id,
        payload: { url: newFunnelPageUrl, name },
      })
      setTimeout(() => emitter.emit('refreshFunnelPage'), 4000)
    } catch (error) {
      console.error('error while editing page --> ', error)
    }
  }

  const deleteFunnelPage = async ({
    pageId,
    step,
    funnelId,
  }: {
    pageId: string
    step: FunnelStep
    funnelId: string
  }) => {
    try {
      const newPages = step.pages.filter(p => p !== pageId)
      const stepPayload = {
        stepId: step.id,
        pages: newPages,
      } as FunnelStep

      if (step.split) {
        stepPayload.split = false
        stepPayload.control_traffic = 100
      }
      await FunnelServices.updateFunnelAndPage({
        funnelId,
        locationId: locationId.value,
        funnelStepDetails: stepPayload,
        archivePageId: pageId,
        stepId: step.id,
      })
      setTimeout(() => {
        emitter.emit('hideDeleteModal')
        emitter.emit('refreshFunnelPage')
      }, 4000)
    } catch (error) {
      console.error('Error while deleting funnel page', error)
      if (
        error?.response?.data?.message ===
        'Cannot delete the only page in a step'
      ) {
        emitter.emit('hideDeleteModal')
        emitter.emit('refreshFunnelPage')
      } else {
        alert(t('common.somethingWentWrong'))
      }
    }
  }

  const checkIfUserIsSettingFunnelPathAsRoot = (path: string): boolean => {
    if (path && path.trim() === '/') {
      alert(`${t('common.reservedPathAlertMsg')}`)
      return true
    }

    return false
  }

  const getValidUrl = (url = '') => {
    let newUrl = decodeURIComponent(url)
    newUrl = newUrl.trim().replace(/\s/g, '')
    if (/^(:\/\/)/.test(newUrl)) {
      return `http${newUrl}`
    }
    if (!/^(f|ht)tps?:\/\//i.test(newUrl)) {
      return `https://${newUrl}`
    }
    return newUrl
  }

  const getStoreProducts = async params => {
    const { data } = await ProductServices.listProducts({
      ...params,
      projectMinimalFields: true,
    })
    return data.products
  }

  const getPublicStoreProducts = async params => {
    if (Array.isArray(params.productIds)) {
      return await getPublicStoreProductsWithChunking(params)
    }

    const { data } = await ProductServices.listPublicProducts(params)
    return data.products
  }

  const getPublicStoreProductsWithChunking = async params => {
    const productIds = params.productIds
    const chunkSize = 20

    if (productIds.length <= chunkSize) {
      const requestParams = {
        ...params,
        productIds: productIds.join(','),
      }
      const { data } = await ProductServices.listPublicProducts(requestParams)
      return data.products
    }

    const chunks = []
    for (let i = 0; i < productIds.length; i += chunkSize) {
      chunks.push(productIds.slice(i, i + chunkSize))
    }

    try {
      const chunkPromises = chunks.map(chunk => {
        const requestParams = {
          ...params,
          productIds: chunk.join(','),
          limit: chunk.length,
        }
        return ProductServices.listPublicProducts(requestParams)
      })

      const responses = await Promise.all(chunkPromises)

      const allProducts = responses.reduce((acc, response) => {
        return acc.concat(response.data.products || [])
      }, [])

      return allProducts
    } catch (error) {
      console.error('Error fetching products with chunking:', error)
      return []
    }
  }

  const validateFunnelStepProducts = async (
    funnel: Funnel,
    products: string[]
  ) => {
    const findStepsWithProducts = (products: string[]): Step[] => {
      if (!products?.length || !funnel?.steps) return []

      const productSet = new Set(products)
      return funnel.steps.filter(step =>
        step.products?.some(stepProduct =>
          productSet.has(
            typeof stepProduct === 'string' ? stepProduct : stepProduct._id
          )
        )
      )
    }

    const existingSteps = findStepsWithProducts(products || [])

    // Process each step that contains the specified products
    for (const existingStep of existingSteps) {
      if (existingStep?.products?.length) {
        const productSet = new Set(products || [])
        const updatedProducts = existingStep.products.filter(
          stepProduct =>
            !productSet.has(
              typeof stepProduct === 'string' ? stepProduct : stepProduct._id
            )
        )

        await FunnelServices.updateFunnelStep({
          funnelId: funnelId.value,
          payload: {
            stepId: existingStep.id,
            products: updatedProducts,
          },
        })
      }
    }
  }

  return {
    funnel,
    funnelId,
    pageSettingsModalShown,
    funnelPageToEdit,
    addPageVariationModalShown,
    currentLocationId,
    screenshotLoaded,
    errorInEditingPage,
    showDeleteModal,
    confirmingNewSplit,
    confirmingAdditionalRoutes,
    updatingSplit,
    stats,
    creatingVariation,
    loadingStats,
    additionalRoutes,
    cloningControlPage,
    showControlPageToolTip,
    showVariationPageToolTip,
    importingPageIndex,
    importingFunnelStep,
    pageToEdit,
    editingPage,
    showEditPageModal,
    refreshFunnelPage,
    showNewStepModal,
    funnelDomain,
    fetchFunnel,
    cloneControlPage,
    openFunnelStep,
    updateFunnelStep,
    createVariationPage,
    addNewFunnelPageLookup,
    importStepOrPageHelper,
    getFunnelDomain,
    declareWinner,
    deleteFunnelStep,
    processCloningStep,
    addFunnelPageToStep,
    stepsReordered,
    addNewStep,
    getPreviewUrl,
    navigateToBuilderPage,
    updateFunnelPage,
    deleteFunnelPage,
    checkIfUserIsSettingFunnelPathAsRoot,
    getRouteLinks,
    getValidUrl,
    getStoreProducts,
    getPublicStoreProducts,
  }
}
