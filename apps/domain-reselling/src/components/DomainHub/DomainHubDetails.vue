<script setup lang="ts">
import { useEnableDomainPurchase } from '@/composition/useEnableDomainPurchase'
import { useUtils } from '@/composition/useUtils'
import { useVueI18n } from '@/plugin/vue-i18n'
import { DomainService } from '@/service/DomainService'
import { Domain } from '@/service/FunnelDomainService'
import { DomainHub } from '@/types/domain-hub'
import { UITextSmMedium } from '@gohighlevel/ghl-ui'
import { inject, onBeforeMount, onMounted, onUnmounted, ref } from 'vue'
import SettingContainer from '../AdvancedSettings/SettingContainer.vue'
import DNSRecord from '../DnsOperation/DNSRecord.vue'
import ExternalDomainDNSRecord from '../DnsOperation/ExternalDomainDNSRecord.vue'
import DomainHubConnectedProduct from './DomainHubConnectedProduct.vue'
import DomainHubDomainDetailHeader from './DomainHubDomainDetailHeader.vue'

const emit = defineEmits<{
  (event: 'onShowHome'): void
  (event: 'onLinkDomainToFunnel', domain: Domain): void
  (event: 'onShowConnectDomain'): void
  (
    event: 'onShowTransferInDomain',
    payload: { domain?: string; transferId?: string }
  ): void
}>()

const props = defineProps<{
  domainDetails: DomainHub
}>()

const { setupDomainHubDetails } = useUtils()
const emitter = inject<any>('emitter')
const isLoading = ref(false)
const selectedTab = ref('connected_product')
const t = useVueI18n()

const domainHubDetails = ref<DomainHub | null>(null)
const tabs = ref([{ label: t('connectedProducts'), name: 'connected_product' }])

const { isFeatureEnabled, isFeatureEnabledAtCompanyLevel } =
  useEnableDomainPurchase()

const setupHubDetails = async (data: DomainHub) => {
  try {
    isLoading.value = true
    const baseDetails: DomainHub = {
      ...data,
      transferId: data.transferId ?? props.domainDetails.transferId,
      pendingTransfer:
        data.pendingTransfer ?? props.domainDetails.pendingTransfer,
    }
    domainHubDetails.value = baseDetails
    const updatedDomain = await setupDomainHubDetails(
      baseDetails,
      props.domainDetails.locationId
    )
    domainHubDetails.value = updatedDomain
  } catch (error) {
    console.error(error)
  } finally {
    isLoading.value = false
  }
}

const fetchDomainDetails = async () => {
  try {
    isLoading.value = true
    const { data } = await DomainService.fetchDomainHubList({
      companyId: props.domainDetails.companyId,
      isNative: props.domainDetails?.resellingDetails ? true : false,
      limit: 1,
      offset: 0,
      search: props.domainDetails.domain,
      locationId: props.domainDetails.locationId,
      searchPattern: 'EXACT',
    })
    if (data.count === 0) {
      emit('onShowHome')
    } else {
      setupHubDetails(data.data[0])
    }
  } catch (error) {
    console.error(error)
    emit('onShowHome')
  } finally {
    isLoading.value = false
  }
}

const onChangeTab = (tabName: string) => {
  selectedTab.value = tabName
}

const onForwardTransferIn = (payload: DomainHub) => {
  emit('onShowTransferInDomain', {
    domain: payload?.domain,
    transferId: payload?.transferId,
  })
}

onBeforeMount(async () => {
  if (props.domainDetails.resellingDetails) {
    tabs.value.push({ label: t('dnsRecords'), name: 'dns_record' })
    tabs.value.push({ label: t('advancedSettings'), name: 'advanced_settings' })
  } else if (
    !props.domainDetails.native &&
    isFeatureEnabledAtCompanyLevel.value &&
    isFeatureEnabled.value
  ) {
    tabs.value.push({ label: t('dnsRecords'), name: 'dns_record' })
  }
  domainHubDetails.value = props.domainDetails
  fetchDomainDetails()
})

onMounted(() => {
  emitter.on('onMigrateSuccessfully', () => {
    fetchDomainDetails()
  })
})

onUnmounted(() => {
  emitter.off('onMigrateSuccessfully')
})
</script>

<template>
  <DomainHubDomainDetailHeader
    :domain-details="domainHubDetails"
    @onShowHome="$emit('onShowHome')"
    @onShowTransferInDomain="onForwardTransferIn"
    data-testid="domain-hub-detail-header"
  />
  <div
    class="flex gap-5 w-full"
    data-testid="domain-hub-detail-content"
    role="main"
  >
    <!-- Navigation tabs -->
    <div
      class="flex flex-col"
      data-testid="domain-hub-tabs"
      role="navigation"
      :aria-label="t('domainHub.details.navigationAriaLabel')"
    >
    <!-- eslint-disable-next-line vuejs-accessibility/interactive-supports-focus -->
      <div
        v-for="tab in tabs"
        :key="tab.name"
        :data-testid="`tab-${tab.name}`"
        class="flex items-center h-9 w-[180px] rounded-md cursor-pointer transition-all duration-300"
        :class="{ 'bg-primary-100': selectedTab === tab.name }"
        @click="onChangeTab(tab.name)"
        role="tab"
        :aria-selected="selectedTab === tab.name"
        :aria-controls="`panel-${tab.name}`"
        :tabindex="selectedTab === tab.name ? 0 : -1"
      >
        <UITextSmMedium
          class="pl-3 transition-all duration-300"
          :class="{
            'text-primary-700 font-semibold': selectedTab === tab.name,
          }"
          >{{ tab.label }}</UITextSmMedium
        >
      </div>
    </div>
    <!-- Content area -->
    <div
      class="min-w-0 flex-1"
      data-testid="domain-hub-tab-content"
      role="tabpanel"
      :aria-labelledby="`tab-${selectedTab}`"
    >
      <DNSRecord
        v-if="selectedTab === 'dns_record' && domainDetails.native"
        :domain-details="domainHubDetails"
      />
      <div v-else-if="selectedTab === 'dns_record' && !domainDetails.native">
        <ExternalDomainDNSRecord
          :domain-details="domainHubDetails"
          @onShowTransferInDomain="onForwardTransferIn"
        />
      </div>
      <DomainHubConnectedProduct
        v-else-if="selectedTab === 'connected_product'"
        :domainDetails="domainHubDetails"
        :isLoading="isLoading"
        @refreshDomainHub="fetchDomainDetails"
        @onShowConnectDomain="$emit('onShowConnectDomain')"
        @onLinkDomainToFunnel="data => $emit('onLinkDomainToFunnel', data)"
      />
      <SettingContainer
        v-else-if="selectedTab === 'advanced_settings'"
        :domainDetails="domainHubDetails"
        :isLoading="isLoading"
        :fetchDomainDetails="fetchDomainDetails"
      />
    </div>
  </div>
</template>

<style scoped></style>
