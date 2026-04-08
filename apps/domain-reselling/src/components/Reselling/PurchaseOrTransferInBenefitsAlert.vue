<script setup lang="ts">
  import { AlertCircleIcon } from '@gohighlevel/ghl-icons/24/outline'
  import { UIAlert, UIButton, UIText, UITextSmMedium } from '@gohighlevel/ghl-ui'
  import { useVueI18n } from '@/plugin/vue-i18n'
  const props = defineProps<{
    shouldShowPurchaseBanner: boolean
  }>()

  const emit = defineEmits<{
    (event: 'onShowPurchaseView'): void
  }>()

  const t = useVueI18n()

</script>

<template>
  <UIAlert
    v-if="shouldShowPurchaseBanner"
    id="purchase-or-transfer-in-alert"
    class="purchase-or-transfer-in-alert"
    data-testid="purchase-or-transfer-in-alert"
    type="info"
    :closable="false"
  >
    <template #icon>
      <AlertCircleIcon class="h-5 w-5" />
    </template>
    <template #content>
      <div class="flex items-center gap-1">
        <UITextSmMedium>
          <span class="font-semibold">{{ t('domainConnectTemplate.didYouKnow') }}</span>
          {{ ' ' }}
          {{ t('domainConnectTemplate.purchaseOrTransferInAlertText') }}
        </UITextSmMedium>
        <UIButton
          id="purchase-transfer-button-domain-connect-page"
          :aria-label="t('domainConnectTemplate.purchaseOrTransferInButtonAriaLabel')"
          size="small"
          @click="emit('onShowPurchaseView')"
          text
        >
          <UIText
            id="purchase-or-transfer-in-domain-button-text"
            size="lg"
            weight="semibold"
            class="underline decoration-solid decoration-auto underline-offset-auto inline [text-decoration-skip-ink:auto] [text-underline-position:from-font]"
          >
            {{ t('domainConnectTemplate.purchaseOrTransferInDomainButtonText') }} ->
          </UIText>
        </UIButton>
      </div>
    </template>
  </UIAlert>
</template>
