<script lang="ts" setup>
import { useFunnelDomainsHelper } from '@/composition/useFunnelDomainsHelper'
import { useFunnelSettingsHelper } from '@/composition/useFunnelSettingsHelper'
import { useVueI18n } from '@/plugin/vue-i18n'
import {
  Funnel,
  FunnelServices,
  RedirectResponse,
} from '@/service/FunnelService'
import { LocationServices } from '@/service/LocationService'
import { Domain, FUNNEL_TYPE } from '@/types'
import { InfoCircleIcon } from '@gohighlevel/ghl-icons/24/outline'
import {
  UIButton,
  UICard,
  UIForm,
  UIFormItem,
  UIInput,
  UISelect,
  UISwitch,
  UITextXsMedium,
} from '@gohighlevel/ghl-ui'
import { computed, inject, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import ConfirmDeleteModal from '../funnels_websites/ConfirmDeleteModal.vue'
import ConfirmDomainUpdateModal from './ConfirmDomainUpdateModal.vue'
const t = useVueI18n()
const {
  saving,
  showDomainRemoveModal,
  showDomainChangeModal,
  deleting,
  errMsg,
  showDeleteModal,
  entityName,
  goToConnectDomainSettings,
  goToPurchaseDomainSettings,
  fetchFunnel,
  updateFunnelSettings,
  closeDomainUpdateModal,
  stopSplitTest,
  deleteFunnel,
  fetchChatWidgets,
} = useFunnelSettingsHelper()
const store = inject<any>('store')
const route = useRoute()
const funnel = ref<Funnel>()
const currentLocationId = ref('')
const funnelName = ref(funnel.value?.name)
const funnelPath = ref(funnel.value?.url)
const domainSelected = ref(funnel.value?.domainId || '')
const faviconUrl = ref(funnel.value?.faviconUrl || '')
const headTrackingCode = ref(funnel.value?.trackingCodeHead || '')
const bodyTrackingCode = ref(funnel.value?.trackingCodeBody || '')
const imageOptimization = ref<boolean>()
const isGdprCompliant = ref<boolean>()
const isOptimisePageLoad = ref<boolean>()
const allowPaymentModeOption = ref(false)
const domainChanged = ref(false)
const domainRemoved = ref(false)
const allDomains = ref<Domain[]>([])
const paymentMode = ref<undefined | boolean>(undefined)
const requireCreditCard = ref<undefined | boolean>(true)
const loadingDomains = ref(true)
const chatWidgetsList = ref<{ label: string; value: string }[]>([])
const chatWidgetSelected = ref<string>(undefined)
const redirectDomains = ref<RedirectResponse[]>([])

const {
  showPurchaseDomainBtn,
  initializeBillingConfigs,
  isPurchaseDomainNavigationAllowed,
} = useFunnelDomainsHelper()

onMounted(async () => {
  await initializeBillingConfigs()
  funnel.value = await fetchFunnel()
  currentLocationId.value = route.params.location_id
  funnelName.value = funnel.value?.name
  funnelPath.value = funnel.value?.url
  faviconUrl.value = funnel.value?.faviconUrl || ''
  headTrackingCode.value = funnel.value?.trackingCodeHead || ''
  bodyTrackingCode.value = funnel.value?.trackingCodeBody || ''
  isGdprCompliant.value = funnel.value?.isGdprCompliant || false
  isOptimisePageLoad.value = funnel.value?.isOptimisePageLoad ?? true
  imageOptimization.value =
    funnel.value?.imageOptimization === true ||
    funnel.value?.imageOptimization === undefined
      ? true
      : false
  requireCreditCard.value = funnel.value?.requireCreditCard ?? true
  const {
    data: { domains },
  } = await FunnelServices.getDomains(currentLocationId.value)

  // Get domain URLs and make getBulkRegexRedirects call
  // this is done to Restrict connection of funnel products with redirected domain
  const domainUrls = domains.map(domain => domain.url)

  if (domainUrls.length > 0) {
    try {
      const { data: redirectsResponse } =
        await FunnelServices.getBulkRegexRedirects({
          domains: domainUrls,
          locationId: currentLocationId.value,
        })
      redirectDomains.value = redirectsResponse
    } catch (error) {
      console.error('Error fetching redirect domains:', error)
    }
  }

  // Filter out domains that exist in BulkRegexRedirects
  const redirectUrls = new Set(
    redirectDomains.value.map(redirect => redirect.domain)
  )
  const filteredDomains = domains.filter(
    domain => !redirectUrls.has(domain.url)
  )

  allDomains.value = filteredDomains.map(domain => {
    return {
      label: domain.url,
      value: domain.id,
    }
  })

  loadingDomains.value = false
  domainSelected.value = funnel.value?.domainId || ''

  try {
    const chatWidgets = await fetchChatWidgets()
    chatWidgetsList.value = chatWidgets?.map(widget => {
      return {
        label: widget.name,
        value: widget._id,
      }
    })

    chatWidgetSelected.value = funnel.value?.chatWidgetId ?? ''

    /**
     * Backward compatibility if chat widget was enabled and no chat widget was selected, choose the default chat widget
     */
    if (funnel.value?.isChatWidgetLive && !chatWidgetSelected.value) {
      chatWidgetSelected.value =
        chatWidgets?.find(widget => widget.default)?._id ?? ''
    }

    if (
      chatWidgetSelected.value &&
      !chatWidgets.find(widget => widget._id === chatWidgetSelected.value)
    ) {
      chatWidgetSelected.value = ''
    }
  } catch (e) {
    console.error(e.message)
  }
})
const saveButtonDisabled = computed((): boolean => {
  return (
    loadingDomains.value ||
    saving.value ||
    !funnelName.value ||
    !funnelPath.value ||
    deleting.value
  )
})
const getUpdates = () => {
  return {
    funnelId: funnel.value?._id,
    funnelName: funnelName.value,
    funnelPath: funnelPath.value,
    domainId: domainSelected.value,
    faviconUrl: faviconUrl.value,
    headTrackingCode: headTrackingCode.value,
    bodyTrackingCode: bodyTrackingCode.value,
    allowPaymentModeOption: allowPaymentModeOption.value,
    paymentMode: paymentMode.value,
    chatWidgetId: chatWidgetSelected.value,
    imageOptimization: imageOptimization.value,
    isGdprCompliant: isGdprCompliant.value,
    isOptimisePageLoad: isOptimisePageLoad.value ?? true,
    stopAllSplitTestsAndReset: null,
    requireCreditCard: requireCreditCard.value ?? true,
  }
}
const onClickRemoveDomain = () => {
  domainSelected.value = ''
}
const checkIfDomainChanged = () => {
  if (
    funnel.value?.type === FUNNEL_TYPE.WEBSITE ||
    funnel.value?.type === FUNNEL_TYPE.WEBINAR
  ) {
    showDomainRemoveModal.value = false
    showDomainChangeModal.value = false
    updateFunnelSettings(currentLocationId.value, getUpdates())
    return
  }
  if (domainChanged.value && funnel.value?.domainId) {
    showDomainChangeModal.value = true
    showDomainRemoveModal.value = false
  } else if (domainRemoved.value && funnel.value?.domainId) {
    showDomainRemoveModal.value = true
    showDomainChangeModal.value = false
  } else {
    updateFunnelSettings(currentLocationId.value, getUpdates())
  }
}

const handleDomainPurchaseClick = () => {
  goToPurchaseDomainSettings(
    currentLocationId.value,
    isPurchaseDomainNavigationAllowed.value
  )
}

const handleDomainConnectClick = () => {
  goToConnectDomainSettings(currentLocationId.value)
}

watch(
  () => domainSelected.value,
  newDomain => {
    const current = funnel.value?.domainId
    if (newDomain !== current && current && newDomain) {
      domainChanged.value = true
      domainRemoved.value = false
    } else if (!newDomain && current && newDomain !== current) {
      domainRemoved.value = true
      domainChanged.value = false
    } else if (newDomain === current) {
      domainRemoved.value = false
      domainChanged.value = false
    }
  }
)
watch(
  () => currentLocationId.value,
  async () => {
    if (currentLocationId.value) {
      let isLivePaymentMode
      const funnelPaymentMode = funnel.value.isLivePaymentMode
      if (funnelPaymentMode !== undefined) {
        isLivePaymentMode = funnelPaymentMode
        allowPaymentModeOption.value = true
      } else {
        let location = await store.dispatch(
          'locations/getById',
          currentLocationId.value
        )
        if (!location) {
          const {
            data: { location: locationResponse },
          } = await LocationServices.getById(currentLocationId.value)
          location = locationResponse
        }
        const currentLocation = location
        allowPaymentModeOption.value = !currentLocation.stripe?.publishable_key
        isLivePaymentMode = currentLocation.stripeConnectMode || true
      }
      if (allowPaymentModeOption.value) paymentMode.value = isLivePaymentMode
    }
  }
)
</script>
<template>
  <UICard class="my-3 py-5 px-3 bg-white rounded">
    <UIForm ref="root" id="funnel-settings">
      <div class="flex w-full justify-between">
        <UIFormItem :label="t('common.name')" class="w-1/2 mr-2 pr-3">
          <div class="w-full">
            <UIInput
              id="funnelName"
              class="funnel-setting-input"
              v-model="funnelName"
            />
            <UITextXsMedium class="mt-2">&nbsp;</UITextXsMedium>
          </div>
        </UIFormItem>
        <UIFormItem
          :label="t('common.domain')"
          class="w-1/2"
          id="add-remove-domain"
        >
          <UISelect
            id="funnels"
            class="funnel-setting-input"
            v-model:value="domainSelected"
            :options="[
              {
                label: t('common.selectDomainPlaceHolder'),
                value: '',
                disabled: true,
              },
              ...allDomains,
            ]"
            :loading="loadingDomains"
          />
          <div class="flex text-sm justify-between cursor-pointer mt-2">
            <div v-if="!loadingDomains" class="flex items-center gap-1">
              <UITextXsMedium
                >{{ t('common.domainForEntity') }} -</UITextXsMedium
              >
              <div class="flex items-center gap-1" v-if="showPurchaseDomainBtn">
                <UITextXsMedium
                  id="purchase-domain-funnelWebsite-button"
                  class="text-blue-600"
                  @click="handleDomainPurchaseClick"
                  >{{ t('common.purchaseDomain') }}
                </UITextXsMedium>
                <UITextXsMedium>{{ t('common.or') }}</UITextXsMedium>
              </div>
              <UITextXsMedium
                class="text-blue-600"
                @click="handleDomainConnectClick"
                id="connect-domain-funnelWebsite-button"
              >
                {{ t('common.connectDomain') }}</UITextXsMedium
              >
            </div>
            <div
              v-if="domainSelected"
              @click="onClickRemoveDomain"
              class="text-red-600"
            >
              <UITextXsMedium>{{ t('common.remove') }}</UITextXsMedium>
            </div>
          </div>
        </UIFormItem>
      </div>
      <div class="flex w-full justify-between">
        <UIFormItem :label="t('common.path')" class="w-1/2 mr-2 pr-3">
          <UIInput
            id="path"
            class="funnel-setting-input"
            v-model="funnelPath"
          />
        </UIFormItem>
        <UIFormItem :label="t('common.faviconUrl')" class="w-1/2">
          <UIInput
            id="faviconUrl"
            class="funnel-setting-input"
            v-model="faviconUrl"
          />
        </UIFormItem>
      </div>
      <div class="flex w-full justify-between">
        <UIFormItem
          :label="t('common.headTrackingCode')"
          class="w-1/2 mr-2 pr-3"
          id="c-head-tracking-code"
        >
          <UIInput
            id="head-tracking-code"
            type="textarea"
            class="funnel-setting-input"
            v-model="headTrackingCode"
          />
          <span class="text-sm">
            {{ entityName }}
            {{ t('common.wideTrackingHeadTag') }}
          </span>
        </UIFormItem>
        <UIFormItem
          :label="t('common.bodyTrackingCode')"
          class="w-1/2"
          id="c-body-tracking-code"
        >
          <UIInput
            id="body-tracking-code"
            type="textarea"
            class="funnel-setting-input"
            v-model="bodyTrackingCode"
          />
          <span class="text-sm">
            {{ entityName }}
            {{ t('common.wideTrackingBodyCode') }}
          </span>
        </UIFormItem>
      </div>
      <div class="flex w-full justify-between">
        <UIFormItem
          :label="t('common.chatWidget')"
          class="w-1/2 mr-3 pr-4"
          id="chat-widget"
        >
          <UISelect
            id="chat-widgets"
            class="funnel-setting-input"
            v-model:value="chatWidgetSelected"
            :options="[
              {
                label: 'None',
                value: '',
              },
              ...chatWidgetsList,
            ]"
            :loading="!chatWidgetsList"
          />
        </UIFormItem>
      </div>
      <div class="flex flex-wrap w-full justify-start pt-2">
        <UIFormItem
          v-if="allowPaymentModeOption"
          :label="t('common.paymentMode')"
          class="w-1/2"
          id="payment-mode"
        >
          <UISwitch v-model:value="paymentMode" />
          <span v-if="paymentMode" class="ml-2">{{ t('common.live') }}</span>
          <span v-else class="ml-2">{{ t('common.test') }}</span>
          <div class="text-sm mt-1 pr-2">
            {{ t('common.funnelPaymentStatus') }}
          </div>
        </UIFormItem>
        <UIFormItem
          v-if="allowPaymentModeOption"
          :label="t('common.requireCreditCard')"
          class="w-1/2"
          id="require-credit-card"
        >
          <UISwitch v-model:value="requireCreditCard" />
          <span v-if="requireCreditCard" class="ml-2">{{
            t('common.enabled')
          }}</span>
          <span v-else class="ml-2">{{ t('common.disabled') }}</span>
          <div class="text-sm mt-1 pr-2">
            {{ t('common.requireCreditCardDesc') }}
          </div>
        </UIFormItem>
        <UIFormItem
          :label="t('common.imageOptimization')"
          class="w-1/2"
          id="image-optimization"
        >
          <UISwitch v-model:value="imageOptimization" />
          <span v-if="imageOptimization" class="ml-2">{{
            t('common.enabled')
          }}</span>
          <span v-else class="ml-2">{{ t('common.disabled') }}</span>
          <div class="text-sm mt-1 pr-2">
            {{ t('common.imagesWillBeOptimized') }}
          </div>
        </UIFormItem>
        <UIFormItem
          :label="t('common.optimizePageLoad')"
          class="w-1/2"
          id="optimize-page-load"
        >
          <UISwitch v-model:value="isOptimisePageLoad" />
          <span v-if="isOptimisePageLoad" class="ml-2">{{
            t('common.enabled')
          }}</span>
          <span v-else class="ml-2">{{ t('common.disabled') }}</span>
          <div class="text-sm mt-1 pr-2">
            {{ t('common.optimizePageLoadInfo') }}
          </div>
        </UIFormItem>
        <UIFormItem
          :label="t('common.gdprFonts')"
          class="w-1/2"
          id="gdpr-compliance"
        >
          <UISwitch v-model:value="isGdprCompliant" />
          <span v-if="isGdprCompliant" class="ml-2">{{
            t('common.enabled')
          }}</span>
          <span v-else class="ml-2">{{ t('common.disabled') }}</span>
          <div class="text-sm mt-1 pr-2">
            {{ t('common.gdprComplianceInfo') }}
          </div>
        </UIFormItem>
      </div>
    </UIForm>
    <div class="flex border-t justify-end">
      <div class="mt-3 mr-3 flex" v-if="errMsg">
        <InfoCircleIcon class="w-6 h-6 mr-2 stroke-red-600"> </InfoCircleIcon
        ><span class="text-red-600 text-sm">{{ errMsg }}</span>
      </div>
      <UIButton
        id="delete-funnel"
        type="error"
        class="mt-3 mr-3"
        :disabled="saveButtonDisabled"
        :loading="deleting"
        size="medium"
        @click="showDeleteModal = true"
        >{{ t('common.deleteEntity') }} {{ entityName }}</UIButton
      >
      <UIButton
        id="delete-funnel"
        type="primary"
        class="mt-3"
        :disabled="saveButtonDisabled"
        :loading="saving"
        size="medium"
        @click="checkIfDomainChanged"
        >{{ t('common.save') }}
      </UIButton>
    </div>
    <ConfirmDeleteModal
      :show="showDeleteModal"
      :title="t('common.deleteSelectedDomain')"
      :warningText="t('common.deleteDomainWarningText')"
      :loading="deleting"
      @closeDeleteModal="showDeleteModal = false"
      @onClickDelete="() => deleteFunnel(currentLocationId)"
    />
    <ConfirmDomainUpdateModal
      :show="showDomainChangeModal || showDomainRemoveModal"
      :updateType="showDomainChangeModal ? 'change' : 'remove'"
      :title="
        showDomainChangeModal
          ? t('common.changingDomain')
          : t('common.removingDomain')
      "
      :loading="saving"
      @closeModal="closeDomainUpdateModal"
      @onClickUpdate="() => stopSplitTest(currentLocationId, getUpdates())"
    />
  </UICard>
</template>
<style>
#add-remove-domain .n-form-item-blank,
#c-head-tracking-code .n-form-item-blank,
#c-body-tracking-code .n-form-item-blank,
#payment-mode .n-form-item-blank,
#gdpr-compliance .n-form-item-blank,
#optimize-page-load .n-form-item-blank,
#image-optimization .n-form-item-blank,
#chat-widget .n-form-item-blank,
#require-credit-card .n-form-item-blank {
  display: block;
}
</style>
