<script lang="ts" setup>
import { useVueI18n } from '@/plugin/vue-i18n'
import {
  UIInput,
  UIModal,
  UIModalContent,
  UIModalFooter,
  UIModalHeader,
} from '@gohighlevel/ghl-ui'
import { computed, ref, watch } from 'vue'

const props = defineProps<{
  show: boolean
  title: string
  loading: boolean
  updateType: string
}>()

const emit = defineEmits<{
  (e: 'closeModal'): void
  (e: 'onClickUpdate'): void
}>()

const t = useVueI18n()
const confirmText = ref('')
const onStepOne = ref(true)
const onStepTwo = ref(false)

const heading = computed(() => {
  return props.updateType === 'change'
    ? t('common.changing')
    : t('common.removing')
})

const confirmLabel = computed(() => {
  if (props.updateType === 'change') return t('common.confirmChange')
  return t('common.confirmDeleting')
})

const positiveText = computed(() => {
  return onStepOne.value
    ? `${t('common.continue')}`
    : props.updateType === 'change'
    ? `${t('common.change')}`
    : `${t('common.yesRemove')}`
})

const disabled = computed(() => {
  if (onStepOne.value) return false
  return props.updateType === 'remove'
    ? confirmText.value !== 'REMOVE'
    : confirmText.value !== 'CHANGE'
})

const onPositiveClick = () => {
  if (onStepOne.value) {
    onStepOne.value = false
    onStepTwo.value = true
  } else emit('onClickUpdate')
}

watch(
  () => props.show,
  newValue => {
    if (!newValue) {
      onStepOne.value = true
      onStepTwo.value = false
    }
  }
)
</script>

<template>
  <UIModal :show="show" id="delete-funnel-product-modal">
    <template #header>
      <UIModalHeader
        id="delete-funnel-header"
        type="primary"
        :title="title"
        @close="emit('closeModal')"
      >
      </UIModalHeader>
    </template>
    <UIModalContent class="pt-0">
      <div v-if="onStepOne">
        <p>{{ heading }} {{ t('common.domainUpdateConfirmHeading') }}:</p>
        <ul class="list-disc pl-4">
          <li>{{ t('common.splitTestInfo') }}</li>
          <li>{{ t('common.deleteSplitTestStatsInfo') }}</li>
        </ul>
        <p class="font-weight-bold mt-2">{{ t('common.areYouSure') }}</p>
      </div>
      <div v-if="onStepTwo" class="mb-3">
        <strong>{{ confirmLabel }}</strong>
        <UIInput id="confirm-text" v-model="confirmText" />
      </div>
    </UIModalContent>
    <template #footer>
      <UIModalFooter
        :positive-text="positiveText"
        :negativeText="t('common.cancel')"
        :disabled="disabled"
        :loading="loading"
        @positive-click="onPositiveClick"
        @negative-click="emit('closeModal')"
        id="modal-footer"
        type="primary"
      >
      </UIModalFooter>
    </template>
  </UIModal>
</template>
