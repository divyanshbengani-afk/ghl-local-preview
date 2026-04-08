<script setup lang="ts">
import { useEnableDomainPurchase } from '@/composition/useEnableDomainPurchase'
import {
  Globe01Icon,
  PlusIcon,
  ShoppingCart01Icon,
} from '@gohighlevel/ghl-icons/24/outline'

import { helpLinksForDomainConnect } from '@/helper/const'
import { useVueI18n } from '@/plugin/vue-i18n'
import { UIButton, UITextMdMedium, UITextSmMedium } from '@gohighlevel/ghl-ui'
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
  <div
    class="flex flex-col bg-white rounded-lg gap-8 shadow-sm justify-center items-center px-8 py-12"
  >
    <div class="flex flex-col items-center justify-center h-full space-y-5">
      <div
        class="flex items-center justify-center w-16 h-16 rounded-full bg-primary-100"
      >
        <div
          class="flex items-center justify-center w-12 h-12 rounded-full bg-primary-200"
        >
          <Globe01Icon class="w-6 h-6 stroke-primary-600" />
        </div>
      </div>
      <div class="flex flex-col items-center space-y-1">
        <UITextMdMedium class="text-gray-900"
          >{{ t('notFoundDomain') }}
        </UITextMdMedium>
      </div>
      <div class="flex gap-4">
        <UIButton
          v-if="showPurchaseDomainBtn"
          @click="handleClick"
          size="large"
          id="purchase-domain"
        >
          <ShoppingCart01Icon class="w-4 h-4 mr-2" />
          {{
            isDomainTransferEnabled
              ? t('purchaseOrTransferDomain')
              : t('purchaseDomain')
          }}
        </UIButton>

        <UIButton
          @click="$emit('onShowConnectDomain')"
          size="large"
          id="connect-domain"
          type="primary"
        >
          <PlusIcon class="w-4 h-4 mr-2 stroke-white" />
          {{ t('connectDomain') }}
        </UIButton>
      </div>
    </div>
    <div
      class="flex flex-col p-4 bg-gray-50 items-center justify-center gap-1 max-w-xl"
    >
      <div class="text-center">
        <UITextMdMedium class="text-gray-900 font-semibold">{{
          t('learnMoreAboutHowDomainsWork')
        }}</UITextMdMedium>
      </div>
      <div class="text-center">
        <UITextSmMedium class="text-gray-600"
          >{{ t('watchVideoTutorial')
          }}<a
            :href="helpLinksForDomainConnect.video_tutorial"
            target="_blank"
            class="!text-primary-700 !font-semibold"
            >{{ ' ' + t('clickHere') }}</a
          >
        </UITextSmMedium>
      </div>
    </div>
  </div>
</template>

<style scoped></style>
