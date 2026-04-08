<script setup lang="ts">
  import { useEnableDomainPurchase } from '@/composition/useEnableDomainPurchase'
  import { useVueI18n } from '@/plugin/vue-i18n'
  import { DomainService } from '@/service/DomainService'
  import { DomainHub } from '@/types/domain-hub'
  import { ArrowRightIcon, HelpCircleIcon, SearchLgIcon } from '@gohighlevel/ghl-icons/24/outline'
  import { UIAlert, UIButton, UIHeader, UIInput, UITextSmMedium, UITooltip } from '@gohighlevel/ghl-ui'
  import { computed, inject, onMounted, reactive, ref } from 'vue'
  import { useRoute } from 'vue-router'
  import PurchaseOrTransferInBenefits from '../DomainTransfer/PurchaseOrTransferInBenefits.vue'
  import TransferBenefits from '../DomainTransfer/TransferBenefits.vue'
  import DomainHubConnectedProductEmptyState from './DomainHubConnectedProductEmptyState.vue'
  import DomainHubEmptyState from './DomainHubEmptyState.vue'
  import DomainHubListDetailView from './DomainHubListDetailView.vue'
  import DomainHubListHeader from './DomainHubListHeader.vue'
  const emit = defineEmits<{
    (event: 'onShowPurchaseView'): void
    (event: 'onShowConnectDomain'): void
    (event: 'onShowDomainDetails', payload: DomainHub): void
    (event: 'onShowMigrationDetailedView'): void
    (event: 'onShowTransferInDomain', payload?: { domain?: string; transferId?: string }): void
  }>()

  const types = ref<Array<'native' | 'external'>>(['native', 'external'])
  const showDetailViewed = ref(false)
  const search = ref('')
  const showEmptyState = reactive({ native: false, external: false })
  const noSearchDomainFound = reactive({ native: false, external: false })
  const domainMigrationActionRequired = ref(false)
  const route = useRoute()
  const t = useVueI18n()
  const locationId = route?.params?.location_id as string
  const { initializeBillingConfigs, isFeatureEnabled, isDomainTransferEnabled, isFeatureEnabledAtCompanyLevel, showPurchaseDomainBtn } =
    useEnableDomainPurchase()
  const store = inject<any>('store')
  const user = store?.state?.user?.user

  // Determine whether internal/external domains exist
  const hasInternalDomains = computed(() => !showEmptyState.native)
  const hasExternalDomains = computed(() => !showEmptyState.external)

  // Visibility rules for benefits blocks

  /**
   * Only show TransferBenefits if both internal and external domains are present & showPurchaseDomainBtn is true
   */
  const showTransferBenefits = computed(() => hasInternalDomains.value && hasExternalDomains.value && showPurchaseDomainBtn.value)

  /**
   * Only show PurchaseOrTransferInBenefits if no internal domains are present & showPurchaseDomainBtn is true
   */
  const showPurchaseOrTransferBenefits = computed(() => !hasInternalDomains.value && showPurchaseDomainBtn.value)

  /**
   * only show "Connect a Domain" button inside `PurchaseOrTransferBenefits` when no internal or external domains are present
   */
  const showConnectInPurchaseTransferBenefits = computed(() => !hasInternalDomains.value && !hasExternalDomains.value)

  const fetchMigrationRequiredDomain = async () => {
    try {
      const { data: { count = 0 } = {} } = await DomainService.fetchMigrationRequiredDomain({
        locationId,
        limit: 1,
        offset: 0,
      })
      domainMigrationActionRequired.value = count > 0
    } catch (error) {
      console.error(error)
      domainMigrationActionRequired.value = false
    }
  }

  const showMigrationDetailedView = () => emit('onShowMigrationDetailedView')

  const showDomainDetails = (domainData: DomainHub) => emit('onShowDomainDetails', domainData)

  const onSwitchToDetailView = (type: 'native' | 'external') => {
    types.value = [type]
    showDetailViewed.value = true
    if (type === 'external') {
      noSearchDomainFound.native = true
    } else if (type === 'native') {
      noSearchDomainFound.external = true
    }
  }

  const onShowOverview = () => {
    types.value = ['native', 'external']
    noSearchDomainFound.native = false
    noSearchDomainFound.external = false
    showDetailViewed.value = false
  }

  const onShowEmptyState = (type: 'native' | 'external') => {
    showEmptyState[type] = true
  }

  const onShowNoSearchDomainFound = (payload: { type: 'native' | 'external'; value: boolean }) => {
    noSearchDomainFound[payload.type] = payload.value
  }

  const onShowTransferInDomain = (payload: DomainHub) => {
    emit('onShowTransferInDomain', {
      domain: payload.domain,
      transferId: payload.transferId,
    })
  }

  onMounted(() => {
    initializeBillingConfigs()
    fetchMigrationRequiredDomain()
  })
</script>

<template>
  <template v-if="showEmptyState.external && showEmptyState.native">
    <UIHeader id="domains" data-testid="domains-header" role="banner" :title="t('domains')">
      <template #title-extra>
        <UITooltip>
          <template #trigger>
            <HelpCircleIcon class="h-4 w-4 ml-2 text-gray-500 cursor-pointer" />
          </template>
          <UITextSmMedium class="text-white font-semibold">
            {{ t('domainHelpTooltip') + ' ' }}
            <span class="text-primary-500">
              <a
                href="https://help.leadconnectorhq.com/support/solutions/articles/155000005357-domains-complete-overview-and-centralized-management-"
                target="_blank"
              >
                {{ t('clickHere') }}
              </a>
            </span>
          </UITextSmMedium>
        </UITooltip>
      </template>
    </UIHeader>
    <PurchaseOrTransferInBenefits
      v-if="showPurchaseOrTransferBenefits"
      class="mb-2"
      @on-show-transfer-in-domain="emit('onShowTransferInDomain')"
      @on-purchase-domain="$emit('onShowPurchaseView')"
      @on-connect-domain="$emit('onShowConnectDomain')"
      :show-connect-domain="true"
      :show-transfer-in-domain="true"
      :user="user"
    />
    <DomainHubEmptyState
      v-else
      @on-show-connect-domain="$emit('onShowConnectDomain')"
      @on-show-purchase-view="$emit('onShowPurchaseView')"
    />
  </template>
  <template v-else>
    <DomainHubListHeader @on-show-connect-domain="$emit('onShowConnectDomain')" @on-show-purchase-view="$emit('onShowPurchaseView')" />
    <!-- Internal and External Domains -->
    <div class="flex flex-col w-full gap-8">
      <!-- Search Input -->
      <div class="flex items-center justify-end -mb-[68px]">
        <div class="w-[320px]">
          <UIInput
            data-testid="domain-hub-search"
            id="domain-hub-search"
            v-model="search"
            :placeholder="t('searchDomainSubDomainPlaceholder')"
            :clearable="true"
          >
            <template #prefix>
              <SearchLgIcon class="w-5 h-5 text-gray-400" />
            </template>
          </UIInput>
        </div>
      </div>
      <!-- Domain Type Heading and Domain List -->
      <DomainHubListDetailView
        v-for="type in types"
        :key="type"
        :type="type"
        :search="search"
        :showDetailViewed="showDetailViewed"
        :transferDomainEnabled="isFeatureEnabled && isDomainTransferEnabled"
        :forceShowViewForNative="showPurchaseOrTransferBenefits && (hasExternalDomains || hasInternalDomains)"
        @on-show-detailed-view="onSwitchToDetailView"
        @on-show-domain-details="showDomainDetails"
        @on-show-overview="onShowOverview"
        @on-show-empty-state="onShowEmptyState"
        @on-show-no-search-domain-found="onShowNoSearchDomainFound"
        @on-show-transfer-in-domain="onShowTransferInDomain"
      >
        <template #actionRequired v-if="type === 'external'">
          <!-- migration required notice -->
          <div v-if="domainMigrationActionRequired" class="pb-2">
            <UIAlert id="migration-required-notice" type="warning" :closable="false">
              <template #title>
                <div class="flex items-center justify-between gap-2">
                  <UITextSmMedium>
                    {{ t('migrationRequiredChecklistWarning') }}
                  </UITextSmMedium>
                  <UIButton
                    id="fix-now"
                    size="small"
                    @click="showMigrationDetailedView"
                    :disabled="false"
                    :loading="false"
                    :ghost="false"
                    :quaternary="true"
                    :circle="true"
                    :text="true"
                  >
                    <UITextSmMedium class="text-warning-700 flex items-center gap-1">
                      {{ t('fixNow') }}
                      <ArrowRightIcon class="w-4 h-4 stroke-warning-700" />
                    </UITextSmMedium>
                  </UIButton>
                </div>
              </template>
            </UIAlert>
          </div>
          <!-- transfer domain benefits -->
          <TransferBenefits v-if="showTransferBenefits" class="mb-2" @on-show-transfer-in-domain="emit('onShowTransferInDomain')" />
        </template>
        <template #actionRequired v-else>
          <!-- purchase or transfer in domain benefits -->
          <PurchaseOrTransferInBenefits
            v-if="showPurchaseOrTransferBenefits"
            class="mb-2"
            @on-show-transfer-in-domain="emit('onShowTransferInDomain')"
            @on-purchase-domain="$emit('onShowPurchaseView')"
            @on-connect-domain="$emit('onShowConnectDomain')"
            :show-connect-domain="showConnectInPurchaseTransferBenefits"
            :show-transfer-in-domain="true"
            :user="user"
          />
        </template>
      </DomainHubListDetailView>
      <DomainHubConnectedProductEmptyState
        v-if="noSearchDomainFound.external && noSearchDomainFound.native"
        :emptyStateForSearchDomain="true"
      />
    </div>
  </template>
</template>
