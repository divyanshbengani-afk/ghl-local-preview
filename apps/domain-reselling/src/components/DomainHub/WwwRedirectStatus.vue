<script setup lang="ts">
  import { WwwRedirectState } from '@/composition/useWwwRedirect'
  import { useVueI18n } from '@/plugin/vue-i18n'
  import { Loading01Icon } from '@gohighlevel/ghl-icons/24/outline'
  import { UITag, UITextXsMedium } from '@gohighlevel/ghl-ui'
  defineProps<{
    state: WwwRedirectState
    isRedirectFromProp?: boolean
  }>()

  const t = useVueI18n()
</script>

<template>
  <!-- Show Redirected tag from prop OR after successful www redirect -->
  <UITextXsMedium
    v-if="isRedirectFromProp || state === WwwRedirectState.SUCCESS"
    id="is-redirect"
    data-testid="www-redirect-success"
    class="bg-gray-100 rounded-xl px-2 border border-gray-300 text-gray-700 py-0.5"
  >
    {{ t('redirected') }}
  </UITextXsMedium>

  <!-- Loading state for www redirect -->
  <div
    v-else-if="state === WwwRedirectState.LOADING"
    data-testid="www-redirect-loading"
    class="flex items-center gap-1 bg-primary-50 rounded-lg px-2 py-0.5"
  >
    <div><Loading01Icon class="w-5 h-5 animate-spin stroke-primary-500" /></div>
    <UITextXsMedium class="text-primary-700">{{ t('settingUpRedirect') }}</UITextXsMedium>
  </div>

  <!-- Failed state for www redirect -->
  <UITag v-else-if="state === WwwRedirectState.FAILED" id="redirect-failed" data-testid="www-redirect-failed" size="small" type="error">
    {{ t('redirectFailed') }}
  </UITag>
</template>

<style scoped>
  @keyframes spin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }

  .animate-spin {
    animation: spin 1s linear infinite;
  }
</style>
