<script setup lang="ts">
import { useVueI18n } from '@/plugin/vue-i18n'
import {
  UIButton,
  UIModal,
  UIModalContent,
  UIModalHeader,
  UITextSmNormal,
} from '@gohighlevel/ghl-ui'
import { onBeforeUnmount, ref } from 'vue'

const t = useVueI18n()
const props = defineProps<{
  show: boolean
  transferId: string
}>()

const emit = defineEmits<{
  (e: 'update:show', show: boolean): void
  (e: 'cloudFlareModalTimerComplete', show: boolean): void
}>()

const countdown = ref(30)
const isTimerRunning = ref(false)
let timerInterval: ReturnType<typeof setInterval> | null = null

const closeModal = () => {
  // Clear timer if running when modal closes
  if (timerInterval) {
    clearInterval(timerInterval)
    timerInterval = null
  }
  isTimerRunning.value = false
  countdown.value = 30
  emit('update:show', false)
}

const handleConfirm = () => {
  if (isTimerRunning.value) return // Prevent multiple timers

  isTimerRunning.value = true
  countdown.value = 30

  timerInterval = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      clearInterval(timerInterval!)
      timerInterval = null
      isTimerRunning.value = false
      countdown.value = 30 // reset timer
      emit('cloudFlareModalTimerComplete', true)
      emit('update:show', false)
    }
  }, 1000)
}

// Clean up timer on component unmount
onBeforeUnmount(() => {
  if (timerInterval) {
    clearInterval(timerInterval)
  }
})
</script>

<template>
  <UIModal
    role="dialog"
    :maskClosable="false"
    aria-labelledby="cloudflare-proxy-modal-title"
    aria-describedby="cloudflare-proxy-modal-description"
    id="cloudflare-proxy-modal"
    data-testid="cloudflare-proxy-modal"
    :show="show"
    @update:show="val => emit('update:show', val)"
    :width="880"
  >
    <template #header>
      <UIModalHeader
        id="cloudflare-proxy-modal-header"
        :title="t('domainTransfer.cloudflareProxyModal.title')"
        @close="closeModal"
      >
        <template #customDescription>
          <UITextSmNormal class="text-gray-600">
            {{ t('domainTransfer.cloudflareProxyModal.description') }}
          </UITextSmNormal>
        </template>
      </UIModalHeader>
    </template>

    <UIModalContent>
      <div>
        <img
          loading="lazy"
          src="https://cdn.apisystem.tech/domain/CloudFlareProxy.gif"
          :alt="t('domainTransfer.cloudflareProxyModal.imageAlt')"
          class="w-[832px] h-[398px]"
          style="background: transparent"
        />
      </div>
    </UIModalContent>
    <template #footer>
      <div class="flex justify-end gap-3 mt-2">
        <div class="flex justify-end">
          <UIButton
            id="cloudflare-proxy-modal-close-btn"
            type="secondary"
            @click="closeModal"
            class="border-gray-300 border-solid border"
          >
            {{ t('close') }}
          </UIButton>
        </div>
        <div class="flex justify-end">
          <UIButton
            id="cloudflare-proxy-modal-confirm-btn"
            type="primary"
            @click="handleConfirm"
            :disabled="isTimerRunning"
          >
            <span>
              {{ t('domainTransfer.cloudflareProxyModal.confirm') }} </span>
                          <!-- eslint-disable-next-line @intlify/vue-i18n/no-raw-text -->
              <span v-if="isTimerRunning"> ({{ countdown }}s)</span>
          </UIButton>
        </div>
      </div>
    </template>
  </UIModal>
</template>
