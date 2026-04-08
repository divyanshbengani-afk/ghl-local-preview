import { getFunnelStepPageRoute, getFunnelWebsiteRoute } from '@/helper/const'
import { Funnel, FunnelServices } from '@/service/FunnelService'
import { computed, inject, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useFunnelPagesHelper } from '@/composition/useFunnelPagesHelper'
import { useVueI18n } from '@/plugin/vue-i18n'
import { ChatWidgetService } from '@/service/ChatWidgetService'
import { FUNNEL_TYPE } from '@/types'
import { GetChatWidgetPayload } from '@/types/ChatWidget'
import { unwrapValue } from '@platform-ui/vue-compat-utils'
export const useFunnelSettingsHelper = () => {
  const { checkIfUserIsSettingFunnelPathAsRoot } = useFunnelPagesHelper()

  const t = useVueI18n()
  const router = useRouter()
  const route = useRoute()
  const store = inject<any>('store')
  const emitter = inject<any>('emitter')

  const saving = ref(false)
  const deleting = ref(false)
  const showDeleteModal = ref(false)
  const showDomainChangeModal = ref(false)
  const showDomainRemoveModal = ref(false)
  const errMsg = ref('')
  const funnel = ref<Funnel>()
  const chatWidgets = ref([])

  const isWebsite = computed(() => {
    return (
      funnel.value?.type === FUNNEL_TYPE.WEBSITE ||
      funnel.value?.type === FUNNEL_TYPE.WEBINAR
    )
  })
  const isStore = computed(() => {
    return funnel.value?.isStoreActive
  })

  const entityName = computed((): string => {
    switch (funnel.value?.type) {
      case 'funnel':
        return `${t('common.funnel')}`
      case 'webinar':
        return `${t('common.webinar')}`
      case 'website':
        if (isStore.value) {
          return `${t('common.store')}`
        }
        return `${t('common.website')}`
      default:
        return `${t('common.funnel')}`
    }
  })

  const fetchFunnel = async (funnelId?: string) => {
    const {
      data: { data },
    } = await FunnelServices.fetchFunnelById(
      unwrapValue(router?.currentRoute)?.params?.funnel_id ?? funnelId
    )
    funnel.value = data
    return data
  }

  const fetchChatWidgets = async () => {
    const params: GetChatWidgetPayload = {
      locationId: route.params.location_id,
      limit: 100,
      offset: 0,
    }
    const { data } = await ChatWidgetService.fetchAllChatWidgets(params)
    chatWidgets.value = data.chatWidgets
    return chatWidgets.value
  }

  const goToConnectDomainSettings = (currentLocationId: string) => {
    router.push({
      name: 'domain_settings',
      params: { location_id: currentLocationId },
      query: {
        domainConnect: 'true',
      },
    })
  }

  const goToPurchaseDomainSettings = (
    currentLocationId: string,
    showPurchase?: boolean
  ) => {
    router.push({
      name: 'domain_settings',
      params: { location_id: currentLocationId },
      query: showPurchase
        ? {
            domainPurchase: 'true',
          }
        : { domainPurchase: 'false' },
    })
  }

  const closeDomainUpdateModal = () => {
    showDomainChangeModal.value = false
    showDomainRemoveModal.value = false
  }

  const stopSplitTest = async (currentLocationId, updates) => {
    try {
      saving.value = true
      const params = {
        locationId: currentLocationId,
        funnelId: funnel.value?._id,
        userId: store.state.auth.user.userId,
      }
      updates.stopAllSplitTestsAndReset = params
      closeDomainUpdateModal()
      await updateFunnelSettings(currentLocationId, updates)
    } catch (error) {
      saving.value = false
      closeDomainUpdateModal()
      console.error(error)
    }
  }

  const updateFunnelSettings = async (currentLocationId, updates) => {
    try {
      const { funnelPath } = updates
      saving.value = true
      const path = funnelPath.trim()
      if (
        path !== funnel.value?.url &&
        checkIfUserIsSettingFunnelPathAsRoot(path)
      ) {
        return
      }

      const payload = {
        locationId: currentLocationId,
        funnelId: funnel.value?._id,
        funnelPath: path,
        ...updates,
      }
      const { data } = await FunnelServices.updateFunnelSettings(payload)
      const { pathsUpdated, name } = data
      if (pathsUpdated) alert(`${t('common.pathsUpdatedDuetoConflict')}`)
      setTimeout(() => {
        saving.value = false
        router.push({
          name: getFunnelStepPageRoute(funnel.value),
          params: {
            funnel_id: funnel.value?._id,
            location_id: currentLocationId,
          },
        })
        if (isWebsite.value) emitter.emit('onPageTabClick', 'pages')
        else emitter.emit('onPageTabClick', 'steps')
        emitter.emit('update-funnel-name', {
          name,
          url: updates.funnelPath,
          domainId: updates.domainId,
        })
      }, 4000)
    } catch (error) {
      console.error(error)
      errMsg.value = `${t('common.funnelUpdatedFailed')}`
      saving.value = false
    }
  }

  const updateFunnelName = async (currentLocationId, updates) => {
    try {
      saving.value = true

      const payload = {
        locationId: currentLocationId,
        ...updates,
      }

      await FunnelServices.updateFunnelName(payload)
      await new Promise(resolve => setTimeout(resolve, 4000))
    } catch (error) {
      errMsg.value = `${t('common.funnelUpdatedFailed')}`
      saving.value = false
    }
  }

  const deleteFunnel = async currentLocationId => {
    if (funnel.value) {
      try {
        const funnelId = route.params.funnel_id
        deleting.value = true

        await FunnelServices.deleteFunnel({
          locationId: currentLocationId,
          funnelId,
          userId: store.state.auth.user.userId,
        })
        router.push({
          name: getFunnelWebsiteRoute(funnel.value),
          params: {
            location_id: currentLocationId,
          },
        })
        deleting.value = false
        showDeleteModal.value = false
      } catch (error) {
        deleting.value = false
        showDeleteModal.value = false
        alert(t('common.somethingWentWrong'))
        console.error('Error while deleting funnel --> ', error)
      }
    }
  }

  return {
    funnel,
    saving,
    deleting,
    showDeleteModal,
    showDomainChangeModal,
    showDomainRemoveModal,
    errMsg,
    isWebsite,
    entityName,
    goToConnectDomainSettings,
    goToPurchaseDomainSettings,
    stopSplitTest,
    updateFunnelSettings,
    deleteFunnel,
    fetchFunnel,
    closeDomainUpdateModal,
    fetchChatWidgets,
    updateFunnelName,
  }
}
