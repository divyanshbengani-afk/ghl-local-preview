<script setup lang="ts">
import { useEnableDomainPurchase } from '@/composition/useEnableDomainPurchase'
import { useVueI18n } from '@/plugin/vue-i18n'
import {
  HelpCircleIcon,
  PlusIcon,
  ShoppingCart01Icon,
} from '@gohighlevel/ghl-icons/24/outline'
import { UIHeader, UITextSmMedium, UITooltip } from '@gohighlevel/ghl-ui'
import { inject, onMounted } from 'vue'

const emit = defineEmits<{
  (event: 'onShowConnectDomain'): void
  (event: 'onShowPurchaseView'): void
}>()

const emitter = inject<any>('emitter')
const t = useVueI18n()
const {
  initializeBillingConfigs,
  showDomainPurchaseModal,
  showPurchaseDomainBtn,
  isDomainTransferEnabled,
} = useEnableDomainPurchase()

const handleClick = () => {
  if (showDomainPurchaseModal.value) {
    emitter.emit('onShowEnableFeatureModal', true)
  } else {
    emit('onShowPurchaseView')
  }
}

onMounted(async () => {
  await initializeBillingConfigs()
})
</script>

<template>
  <UIHeader
    id="domains"
    data-testid="domains-header"
    role="banner"
    :title="t('domains')"
    :primaryText="t('connectDomain')"
    :primaryActionIcon="PlusIcon"
    @primaryClick="$emit('onShowConnectDomain')"
    @secondaryClick="handleClick"
    v-bind="{
      secondaryText: showPurchaseDomainBtn
        ? isDomainTransferEnabled
          ? t('purchaseOrTransferDomain')
          : t('purchaseDomain')
        : undefined,
      secondaryActionIcon: showPurchaseDomainBtn
        ? ShoppingCart01Icon
        : undefined,
    }"
  >
    <template #title-extra>
      <UITooltip>
        <template #trigger>
          <HelpCircleIcon class="h-4 w-4 ml-2 text-gray-500 cursor-pointer" />
        </template>
        <UITextSmMedium class="text-white font-semibold"
          >{{ t('domainHelpTooltip') + ' '
          }}<span class="text-primary-500"
            ><a
              href="https://help.leadconnectorhq.com/support/solutions/articles/155000005357-domains-complete-overview-and-centralized-management-"
              target="_blank"
              >{{ t('clickHere') }}</a
            ></span
          ></UITextSmMedium
        >
      </UITooltip>
    </template>
  </UIHeader>
</template>
