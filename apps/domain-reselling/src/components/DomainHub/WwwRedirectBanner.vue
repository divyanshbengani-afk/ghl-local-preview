<script setup lang="ts">
  import { useVueI18n } from '@/plugin/vue-i18n'
  import { ArrowRightIcon, InfoCircleIcon, XCloseIcon } from '@gohighlevel/ghl-icons/24/outline'
  import { UIButton, UITextSmMedium } from '@gohighlevel/ghl-ui'

  defineProps<{
    sourceDomain: string
    targetDomain: string
  }>()

  const emit = defineEmits<{
    (event: 'onSetRedirect'): void
    (event: 'onDismiss'): void
  }>()

  const t = useVueI18n()
</script>

<template>
  <!-- Banner Container -->
  <div
    id="www-redirect-banner"
    data-testid="www-redirect-banner"
    role="alert"
    class="flex items-center justify-between w-full px-3 py-2 mb-[20px] bg-primary-25 border border-primary-300 rounded-lg"
  >
    <!-- Banner Content -->
    <div class="flex items-center gap-3">
      <!-- Message Text -->
      <div><InfoCircleIcon class="w-5 h-5 stroke-primary-600" /></div>
      <div>
        <UITextSmMedium class="text-primary-700">
          {{
            t('redirectAllWebTraffic', {
              source: sourceDomain,
              target: targetDomain,
            })
          }}
        </UITextSmMedium>
      </div>
      <!-- Set Redirect Action Button -->
      <div class="flex items-center border-b border-primary-700">
        <UIButton
          @click="emit('onSetRedirect')"
          id="set-www-redirect-button"
          data-testid="set-www-redirect-button"
          size="small"
          :quaternary="true"
          :text="true"
        >
          <UITextSmMedium class="text-primary-700 !font-semibold flex items-center gap-1">
            {{ t('setRedirect') }}
            <ArrowRightIcon class="w-4 h-4 stroke-primary-700" />
          </UITextSmMedium>
        </UIButton>
      </div>
    </div>
    <!-- Dismiss Button -->
    <div>
      <UIButton
        class="flex items-center gap-1"
        @click="emit('onDismiss')"
        id="dismiss-www-redirect-button"
        data-testid="dismiss-www-redirect-button"
        :aria-label="t('domainTransfer.progressLostAlert.closeAriaLabel')"
        size="small"
        :quaternary="true"
        :circle="true"
        :text="true"
      >
        <XCloseIcon class="w-5 h-5 stroke-primary-500" />
      </UIButton>
    </div>
  </div>
</template>
