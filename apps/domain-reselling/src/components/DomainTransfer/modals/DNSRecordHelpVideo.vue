<script lang="ts" setup>
import { useVueI18n } from '@/plugin/vue-i18n'
import {
  UIAlert,
  UIModal,
  UIModalContent,
  UIModalHeader,
} from '@gohighlevel/ghl-ui'
const t = useVueI18n()

defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
})

defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()
</script>

<template>
  <UIModal
    :show="modelValue"
    @update:show="$emit('update:modelValue', $event)"
    :width="512"
  >
    <template #header>
      <UIModalHeader
        id="dns-record-help-header"
        :title="t('domainTransfer.dnsRecords.howToCompareTitle')"
        :description="t('domainTransfer.dnsRecords.watchVideoDescription')"
        @close="$emit('update:modelValue', false)"
      />
    </template>

    <UIModalContent>
      <div
        class="rounded-xl bg-black w-full aspect-video flex items-center justify-center mb-4"
      >
        <div class="w-16 h-16 relative">
          <div class="bg-red-600 w-full h-full rounded-full"></div>
          <div class="absolute inset-0 flex items-center justify-center">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M7 17V7L19 12L7 17Z" fill="white" />
            </svg>
          </div>
        </div>
      </div>

      <UIAlert id="dns-record-help-alert" type="info">
        <template #content>
          {{ t('domainTransfer.dnsRecords.needFurtherHelp') }}
        </template>
      </UIAlert>
    </UIModalContent>
  </UIModal>
</template>
