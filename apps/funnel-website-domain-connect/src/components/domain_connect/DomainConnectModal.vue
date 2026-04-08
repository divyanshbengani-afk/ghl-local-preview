<script name="DomainConnectModal" setup lang="ts">
import { useRecord } from '@/composition/useRecord'
import { DomainConnectServices } from '@/service/DomainConnectService'
import { Globe02Icon, XCloseIcon } from '@gohighlevel/ghl-icons/24/outline'
import { UIModal } from '@gohighlevel/ghl-ui'
import { computed, ref } from 'vue'
import { useVueI18n } from '../../plugin/vue-i18n'
import {
  DOMAIN_CONNECT_PRODUCT_TYPES,
  DOMAIN_CONNECT_PROVIDERS,
  DomainConnectConfigurationInterface,
  TEMPLATE_LOOKUP,
} from '../../types'
import DomainConnectAuthorization from './DomainConnectAuthorization.vue'
import DomainConnectForm from './DomainConnectForm.vue'
import DomainConnectHighlevelAuthorization from './DomainConnectHighlevelAuthorization.vue'
import DomainConnectLoader from './DomainConnectLoader.vue'
import DomainConnectOtherProviders from './DomainConnectOtherProviders.vue'
import { useRoute } from 'vue-router'

const t = useVueI18n()

const props = defineProps<{
  showModal: boolean
  configuration: DomainConnectConfigurationInterface
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const route = useRoute()
const showRecords = ref(false)
const showLoader = ref(false)
const loadingPercentage = ref(0)
const provider = ref<DOMAIN_CONNECT_PROVIDERS>(null)
const hlDomainId = ref<string | undefined>(undefined)
const payloadData = ref<
  { domain: string; subDomainValue?: string; addRootOrWWW: boolean } | undefined
>(undefined)
const template = ref<TEMPLATE_LOOKUP>()
const locationId = route?.params?.location_id
const intervalRef = ref()

const {
  addRecords,
  recordTableData,
  resetRecords,
  authorizeUrl,
  fetchAuthorizationUrl,
  domainPreCheckResult,
  fetchDomainPreCheck,
  isProcessing: isRecordAddingProcessing,
} = useRecord()

const closeModal = () => {
  emit('close')
  setTimeout(() => {
    // reset state
    resetState()
  }, 500)
}

const resetState = () => {
  clearInterval(intervalRef.value)
  showRecords.value = false
  resetRecords()
  loadingPercentage.value = 0
  payloadData.value = undefined
  provider.value = undefined
  showLoader.value = false
  template.value = undefined
  domainPreCheckResult.value = {
    conflict: false,
    message: '',
    helpDocLink: '',
    conflictType: '',
    conflictingProduct: '',
    fullDomain: '',
    connectedToOtherLocation: false,
  }
}

const getTemplate = ({
  domain,
  subDomainValue,
  addRootOrWWW,
}: {
  domain: string
  subDomainValue: string
  addRootOrWWW: boolean
}) => {
  if (props.configuration.team === DOMAIN_CONNECT_PRODUCT_TYPES.EMAIL) {
    template.value = TEMPLATE_LOOKUP.email
  } else if (domain) {
    if (addRootOrWWW) {
      template.value = TEMPLATE_LOOKUP.aCname
    } else if (subDomainValue) {
      template.value = TEMPLATE_LOOKUP.cname
    } else {
      template.value = TEMPLATE_LOOKUP.a
    }
  }
}

const getProviderDetails = async (
  domain: string,
  productArea: DOMAIN_CONNECT_PRODUCT_TYPES,
  template: string,
  locationId?: string
) => {
  try {
    const { data } = await DomainConnectServices.verifyDNSProviderTemplateData({
      domain,
      productArea,
      template,
      locationId,
    })
    provider.value = data.provider
    hlDomainId.value = data?.domainId
  } catch (err) {
    provider.value = null
    hlDomainId.value = undefined
  }
}

const animateLoader = (total: number) => {
  return new Promise(resolve => {
    intervalRef.value = setInterval(() => {
      loadingPercentage.value += 10
      if (loadingPercentage.value === total) {
        clearInterval(intervalRef.value)
        resolve('Loading Finished')
      }
    }, 500)
  })
}

const addRecordsManually = async ({
  domain,
  subDomainValue,
  addRootOrWWW,
}: {
  domain: string
  subDomainValue: string
  addRootOrWWW: boolean
}) => {
  getTemplate({
    domain,
    subDomainValue,
    addRootOrWWW,
  })
  payloadData.value = {
    domain,
    subDomainValue: subDomainValue || undefined,
    addRootOrWWW,
  }
  provider.value = null
  fetchDomainPreCheck({
    domain,
    host:
      template.value === TEMPLATE_LOOKUP.aCname ? undefined : subDomainValue,
    productArea: props.configuration.team,
    locationId,
  })
  await addRecords({
    domain: domain,
    subDomainValue:
      template.value === TEMPLATE_LOOKUP.aCname ? 'www' : subDomainValue,
    team: props.configuration.team,
    template: template.value,
    provider: provider.value,
  })
  showRecords.value = true
}

const checkProvider = async ({
  domain,
  subDomainValue,
  addRootOrWWW,
}: {
  domain: string
  subDomainValue: string
  addRootOrWWW: boolean
}) => {
  showLoader.value = true
  loadingPercentage.value = 0
  // fetching Provider State
  getTemplate({
    domain,
    subDomainValue,
    addRootOrWWW,
  })
  await getProviderDetails(
    domain,
    props.configuration.team,
    template.value,
    locationId ?? undefined
  )
  await animateLoader(30)
  // fetching DNS State
  payloadData.value = {
    domain,
    subDomainValue: subDomainValue || undefined,
    addRootOrWWW,
  }
  await addRecords({
    domain: domain,
    subDomainValue:
      template.value === TEMPLATE_LOOKUP.aCname ? 'www' : subDomainValue,
    team: props.configuration.team,
    template: template.value,
    provider: provider.value,
  })
  await animateLoader(70)
  // Fetching Url state
  await fetchDomainPreCheck({
    domain,
    host:
      template.value === TEMPLATE_LOOKUP.aCname ? undefined : subDomainValue,
    productArea: props.configuration.team,
    locationId,
  })
  if (provider.value && provider.value !== DOMAIN_CONNECT_PROVIDERS.HIGHLEVEL) {
    await fetchAuthorizationUrl({
      provider: provider.value,
      domain,
      subDomainValue:
        template.value === TEMPLATE_LOOKUP.aCname ? 'www' : subDomainValue,
      team: props.configuration.team,
      template: template.value,
    })
  }
  await animateLoader(100)
  showLoader.value = false
  showRecords.value = true
}

const checkFlag = computed(() => {
  const showForm = !showRecords.value && !showLoader.value
  const isLoading = showLoader.value
  const showHighlevelProvider =
    provider.value === DOMAIN_CONNECT_PROVIDERS.HIGHLEVEL
  let showOtherProvider = Boolean(
    !provider.value && payloadData.value && template.value
  )
  const showAuthorization = Boolean(
    provider.value && payloadData.value && template.value && authorizeUrl.value
  )

  if (
    !showForm &&
    !isLoading &&
    !showAuthorization &&
    !showOtherProvider &&
    !showHighlevelProvider
  ) {
    showOtherProvider = true
  }

  return {
    showForm,
    isLoading,
    showOtherProvider,
    showAuthorization,
    showHighlevelProvider,
  }
})
</script>

<template>
  <UIModal
    :width="580"
    :show="showModal"
    role="dialog"
    aria-modal="true"
    aria-labelledby="modal-title"
    data-testid="domain-connect-modal"
  >
    <template #header>
      <div class="flex flex-col gap-4">
        <div class="flex justify-between w-full">
          <div>
            <div
              class="p-2 rounded-full bg-success-50"
              v-if="!showLoader && !showRecords"
              data-testid="domain-icon-container"
            >
              <div class="p-2 rounded-full bg-success-100">
                <Globe02Icon
                  class="w-6 h-6 stroke-success-600"
                  aria-hidden="true"
                  data-testid="globe-icon"
                />
              </div>
            </div>
          </div>
          <XCloseIcon
            class="w-6 h-6 cursor-pointer stroke-gray-500"
            @click="closeModal"
            :aria-label="t('closeModalAriaLabel')"
            data-testid="close-modal-button"
          />
        </div>
      </div>
    </template>
    <template #default>
      <DomainConnectForm
        :isRecordAddingProcessing="isRecordAddingProcessing"
        :configuration="configuration"
        @next-step="checkProvider"
        @manual-flow="addRecordsManually"
        v-if="checkFlag.showForm"
      />
      <DomainConnectLoader
        :loading-percentage="loadingPercentage"
        v-else-if="checkFlag.isLoading"
      />
      <DomainConnectHighlevelAuthorization
        v-else-if="checkFlag.showHighlevelProvider && hlDomainId"
        :domain="payloadData.domain"
        :template="template"
        :domainId="hlDomainId"
        :configuration="configuration"
        :sub-domain-value="payloadData.subDomainValue"
        :record-table-data="recordTableData"
        :domain-pre-check-result="domainPreCheckResult"
        @close-modal="closeModal"
        @reset-state="resetState"
      />
      <DomainConnectOtherProviders
        v-else-if="checkFlag.showOtherProvider"
        :domain="payloadData.domain"
        :configuration="configuration"
        :template="template"
        :sub-domain-value="payloadData.subDomainValue"
        :record-table-data="recordTableData"
        :domain-pre-check-result="domainPreCheckResult"
        @close-modal="closeModal"
        @reset-state="resetState"
      />
      <DomainConnectAuthorization
        v-else-if="checkFlag.showAuthorization"
        :provider="provider"
        :domain="payloadData.domain"
        :sub-domain-value="payloadData.subDomainValue"
        :authorize-url="authorizeUrl"
        :template="template"
        :configuration="configuration"
        :record-table-data="recordTableData"
        :domain-pre-check-result="domainPreCheckResult"
        @close-modal="closeModal"
        @reset-state="resetState"
      />
    </template>
  </UIModal>
</template>

<style scoped></style>
