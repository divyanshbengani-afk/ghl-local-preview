<script setup lang="ts">
import ConnectDomainTemplate from '@/components/Reselling/ConnectDomainTemplate.vue'
import Purchase from '@/components/Reselling/DomainPurchase.vue'
import { useVueI18n } from '@/plugin/vue-i18n'
import { Domain } from '@/service/FunnelDomainService'
import {
  DOMAIN_HUB_CONNECTED_PRODUCT_TYPE,
  DomainHub,
} from '@/types/domain-hub'
import { ArrowLeftIcon } from '@gohighlevel/ghl-icons/24/outline'
import { UIButton, UITextSmMedium } from '@gohighlevel/ghl-ui'
import { inject, onMounted, ref } from 'vue'
import DomainHubDetails from './DomainHub/DomainHubDetails.vue'
import DomainHubList from './DomainHub/DomainHubList.vue'
import DomainHubMigration from './DomainHub/DomainHubMigration.vue'
import EnableDomainPurchaseModal from './DomainHub/EnableDomainPurchaseModal.vue'
import DomainTransferFlow from './DomainTransfer/DomainTransferFlow.vue'
import FunnelWebsiteLinkForm from './Templates/FunnelWebsiteLinkForm.vue'
import ProductFormWrapper from './Templates/ProductFormWrapper.vue'
import { useRoute } from 'vue-router'
const route = useRoute()
const t = useVueI18n()

type SelectedView =
  | 'connect-domain'
  | 'domain-details'
  | 'purchase'
  | 'home'
  | 'domain-migration'
  | 'link-domain-to-funnel'
  | 'transfer-in-domain'

const selectedView = ref<SelectedView>('home')
const domainDetails = ref<DomainHub | null>(null)
const transferInDomain = ref<{ domain?: string; transferId?: string }>({})
const funnelDomainDetails = ref<Domain | null>(null)
const emitter = inject<any>('emitter')
const onShowDomainDetails = (details: DomainHub) => {
  domainDetails.value = details
  funnelDomainDetails.value = undefined
  onChangeView('domain-details')
}

const linkDomainToFunnel = (domain: Domain) => {
  funnelDomainDetails.value = domain
  onChangeView('link-domain-to-funnel')
}

const onShowTransferInDomain = (payload?: {
  domain?: string
  transferId?: string
}) => {
  transferInDomain.value = payload || {}
  onChangeView('transfer-in-domain')
}

const onChangeView = (view: SelectedView) => {
  if (view === 'home' || view === 'purchase' || view === 'transfer-in-domain') {
    domainDetails.value = null
  }
  selectedView.value = view
}

onMounted(() => {
  if (route?.query?.domainPurchase === 'true') {
    onChangeView('purchase')
  } else if (route?.query?.domainPurchase === 'false') {
    emitter.emit('onShowEnableFeatureModal', true)

    // Remove domainPurchase from query so that if user reloads the page,
    // they are not redirected to the purchase page
    const newQuery = { ...route.query }
    delete newQuery.domainPurchase
    const searchParams = new URLSearchParams(newQuery).toString()
    window.history.replaceState(
      {},
      '',
      searchParams ? `?${searchParams}` : window.location.pathname
    )
  }

  if (route?.query?.domainConnect === 'true') {
    emitter.emit('onShowEnableFeatureModal', false)
    onChangeView('connect-domain')
  }

  // Check if user is trying to access domain transfer flow with step param but no domain data
  // This happens when user clicks on transfer in domain button, enters the 5 step flow, and then refreshes the page
  if (route?.query?.step && route.query.step.startsWith('transferDomainStep')) {
    // Clear the step parameter from URL since we're redirecting to home
    const newQuery = { ...route.query }
    delete newQuery.step
    const searchParams = new URLSearchParams(newQuery).toString()
    window.history.replaceState(
      {},
      '',
      searchParams ? `?${searchParams}` : window.location.pathname
    )
  }
})
</script>

<template>
  <div class="max-w-[1168px] mx-auto">
    <template v-if="selectedView === 'home'">
      <DomainHubList
        @on-show-connect-domain="onChangeView('connect-domain')"
        @on-show-purchase-view="onChangeView('purchase')"
        @on-show-domain-details="onShowDomainDetails"
        @on-show-migration-detailed-view="onChangeView('domain-migration')"
        @on-show-transfer-in-domain="onShowTransferInDomain"
      />
    </template>
    <template v-else-if="selectedView === 'domain-details' && domainDetails">
      <DomainHubDetails
        :domainDetails="domainDetails"
        @onShowConnectDomain="onChangeView('connect-domain')"
        @onLinkDomainToFunnel="linkDomainToFunnel"
        @onShowHome="onChangeView('home')"
        @onShowTransferInDomain="onShowTransferInDomain"
      />
    </template>
    <template v-else-if="selectedView === 'connect-domain'">
      <ConnectDomainTemplate
        :domainDetails="domainDetails"
        @onShowHome="onChangeView('home')"
        @onShowDomainDetails="onShowDomainDetails"
        @onShowPurchaseView="onChangeView('purchase')"
      />
    </template>
    <template v-else-if="selectedView === 'link-domain-to-funnel'">
      <ProductFormWrapper :product="DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.SITES">
        <template #header>
          <div class="flex justify-between">
            <UIButton
              @click="onShowDomainDetails(domainDetails)"
              id="back-to-home"
              :text="true"
            >
              <ArrowLeftIcon class="w-4 h-4 mr-2" />
              <UITextSmMedium>{{ t('backToDomains') }}</UITextSmMedium>
            </UIButton>
          </div>
        </template>
        <template #content>
          <FunnelWebsiteLinkForm
            v-if="funnelDomainDetails"
            :domain-details="funnelDomainDetails"
            @success="onShowDomainDetails(domainDetails)"
          />
        </template>
      </ProductFormWrapper>
    </template>
    <template v-else-if="selectedView === 'purchase'">
      <Purchase
        @onShowHome="onChangeView('home')"
        @on-show-transfer-in-domain="onShowTransferInDomain"
      />
    </template>
    <template v-else-if="selectedView === 'domain-migration'">
      <DomainHubMigration @onShowHome="onChangeView('home')" />
    </template>
    <template v-else-if="selectedView === 'transfer-in-domain'">
      <DomainTransferFlow
        :domain="transferInDomain.domain"
        :transfer-id="transferInDomain.transferId"
        @onShowHome="onChangeView('home')"
        @onShowPurchaseView="onChangeView('purchase')"
      />
    </template>
  </div>
  <EnableDomainPurchaseModal @onShowPurchaseView="onChangeView('purchase')" />
</template>

<style>
.indicator {
  margin-right: 4px;
  height: 6px;
  min-width: 6px;
  border-radius: 50%;
}

.active-indicator {
  background-color: #68d391;
}

.warning-indicator {
  background-color: #fbbf24;
}

.expired-indicator {
  background-color: #f87171;
}
</style>
