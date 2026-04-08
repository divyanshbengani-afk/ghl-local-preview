<script name="HelpDocLink" setup lang="ts">
import { UITextSmMedium } from '@gohighlevel/ghl-ui'
import { useVueI18n } from '../../plugin/vue-i18n'

const t = useVueI18n()

defineProps<{
  href: string
}>()
</script>

<template>
  <div id="help-doc-link">
    <a
      class="flex w-max !text-error-600 cursor-pointer"
      :href="href"
      target="_blank"
      data-testid="help-doc-link"
      :aria-label="t('helpDocLinkAriaLabel')"
    >
      <UITextSmMedium
        class="underline !font-semibold decoration-error-600 decoration-1 underline-offset-[2px]"
      >
        {{ t('troubleshootThisIssue') }}
      </UITextSmMedium>
    </a>
  </div>
</template>
