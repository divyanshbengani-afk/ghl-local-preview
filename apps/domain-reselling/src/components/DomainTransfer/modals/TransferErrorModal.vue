<script setup lang="ts">
import { useVueI18n } from '@/plugin/vue-i18n'
import {
  AlertTriangleIcon,
  XCloseIcon,
} from '@gohighlevel/ghl-icons/24/outline'
import {
  UIButton,
  UIModal,
  UIModalFooter,
  UIModalHeader,
} from '@gohighlevel/ghl-ui'
import { computed } from 'vue'

const t = useVueI18n()
interface Props {
  show: boolean
  errorType?: 'domain-lock' | 'auth-code'
}

const props = withDefaults(defineProps<Props>(), {
  errorType: 'domain-lock',
})

const emit = defineEmits<{
  (e: 'update:show', value: boolean): void
}>()

const modalTitle = computed(() => {
  return props.errorType === 'domain-lock'
    ? t('domainTransfer.errorModal.lockErrorTitle')
    : t('domainTransfer.errorModal.authCodeErrorTitle')
})

const modalDescription = computed(() => {
  return props.errorType === 'domain-lock'
    ? t('domainTransfer.errorModal.lockErrorDescription')
    : t('domainTransfer.errorModal.authCodeErrorDescription')
})
</script>

<template>
  <UIModal
    :show="show"
    @update:show="value => emit('update:show', value)"
    :width="560"
  >
    <template #header>
      <UIModalHeader
        id="domain-transfer-error-modal-header"
        :title="modalTitle"
        :description="modalDescription"
        @close="emit('update:show', false)"
      >
        <template #customHeader>
          <div class="flex items-start justify-between w-full">
            <div class="flex items-start gap-4">
              <div
                class="flex-shrink-0 w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center"
              >
                <AlertTriangleIcon class="w-6 h-6 text-amber-700" />
              </div>
              <div class="flex-1">
                <h3 class="text-lg font-semibold text-gray-900">
                  {{ modalTitle }}
                </h3>
                <p class="text-sm text-gray-500 mt-1">
                  {{ modalDescription }}
                </p>
              </div>
            </div>
            <UIButton
              id="domain-transfer-error-modal-close-button"
              circle
              text
              @click="emit('update:show', false)"
            >
              <template #icon>
                <XCloseIcon class="w-5 h-5 text-gray-500" />
              </template>
            </UIButton>
          </div>
        </template>
      </UIModalHeader>
    </template>

    <template #footer>
      <UIModalFooter
        id="domain-transfer-error-modal-footer"
        :positive-text="t('close')"
        @positive-click="emit('update:show', false)"
      />
    </template>
  </UIModal>
</template>
