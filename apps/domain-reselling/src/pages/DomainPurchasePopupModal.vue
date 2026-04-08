<script lang="ts" setup>
import DomainPurchase from '@/components/Reselling/DomainPurchase.vue'
import { setupVueI18n } from '@/plugin/vue-i18n'
import { SourceApp } from '@/types/domain'
import { UIContentWrap, UIModal, UIModalContent } from '@gohighlevel/ghl-ui'
import '@gohighlevel/ghl-ui/dist/style.css'
import { PropType, provide } from 'vue'
import '../index.css'

const props = defineProps({
  route: Object,
  router: Object,
  emitter: Object,
  store: Object,
  locale: String,
  show: {
    type: Boolean,
    default: false,
  },
  sourceApp: {
    type: String as PropType<SourceApp>,
    required: true,
  },
})

const emit = defineEmits<{
  (event: 'update:show', value: boolean): void
  (event: 'onShowHome'): void
  (
    event: 'onShowTransferInDomain',
    payload?: { domain?: string; transferId?: string }
  ): void
  (event: 'onPurchaseSuccess', domains: string[]): void
  (event: 'onPurchaseError', error: { title: string; description?: string }): void
}>()

setupVueI18n(props.locale)
// inject current route
provide('route', props.route)
provide('router', props.router)
provide('emitter', props.emitter)
provide('store', props.store)
provide('sourceApp', props.sourceApp)

const handleShowChange = (value: boolean) => {
  emit('update:show', value)
}

const handleShowHome = () => {
  emit('update:show', false)
  emit('onShowHome')
}

const handleShowTransferInDomain = (payload?: {
  domain?: string
  transferId?: string
}) => {
  emit('update:show', false)
  emit('onShowTransferInDomain', payload)
}

const handlePurchaseSuccess = (domains: string[]) => {
  emit('onPurchaseSuccess', domains)
}

const handlePurchaseError = (error: { title: string; description?: string }) => {
  emit('onPurchaseError', error)
}

</script>
<template>
  <UIModal
    className="domain-reselling-modal max-w-[960px] max-h-[848px] !bg-white overflow-y-auto"
    :maskClosable="false"
    :show="show"
    @update:show="handleShowChange"
    id="domain-purchase-popup-modal"
    data-testid="domain-purchase-popup-modal"
    :width="960"
    :height="848"
    role="dialog"
    aria-labelledby="domain-purchase-popup-modal-title"
    aria-describedby="domain-purchase-popup-modal-description"
  >
    <UIModalContent class="!pt-0">
      <UIContentWrap :locale="locale" :fullScreen="false" class="domainPurchasePopup p-0">
        <DomainPurchase
          :isPurchasePopupModalOpen="true"
          :sourceApp="sourceApp"
          @onShowHome="handleShowHome"
          @on-show-transfer-in-domain="handleShowTransferInDomain"
          @onPurchaseSuccess="handlePurchaseSuccess"
          @onPurchaseError="handlePurchaseError"
        />
      </UIContentWrap>
    </UIModalContent>
  </UIModal>
</template>

<style>
.domain-reselling-modal .hl-modal-heading .title {
  padding-bottom: 0px !important;
  align-items: center !important;
}

.domain-reselling-modal.n-card > .n-card__content:first-child {
  padding-top: 0px !important;
}

.domain-reselling-modal.n-card.n-modal {
  padding-top: 0px;
}


</style>
