<script lang="ts" setup>
  import { useVueI18n } from '@/plugin/vue-i18n'
  import { CheckDone01Icon } from '@gohighlevel/ghl-icons/24/outline'
  import { UIInput, UIModal, UIModalContent, UIModalFooter, UIModalHeader, UITag } from '@gohighlevel/ghl-ui'
  import { computed, ref, watch } from 'vue'

  const t = useVueI18n()

  const props = defineProps<{
    show: boolean
    warningText?: string
    title: string
    loading: boolean
  }>()
  const emit = defineEmits<{
    (e: 'closeDeleteModal'): void
    (e: 'onClickDelete'): void
  }>()
  const confirmText = ref('')

  // Get the translated delete word in uppercase for validation
  const deleteWord = computed(() => t('common.delete').toUpperCase())

  watch(
    () => props.show,
    newValue => {
      if (!newValue) confirmText.value = ''
    }
  )
</script>

<template>
  <UIModal :show="show" id="delete-funnel-product-modal">
    <template #header>
      <UIModalHeader
        id="delete-funnel-header"
        type="error"
        :title="title"
        :icon="CheckDone01Icon"
        @close="emit('closeDeleteModal')"
      ></UIModalHeader>
    </template>
    <UIModalContent class="pt-0">
      <UITag type="warning" size="medium" :round="false" class="w-full rounded-md">{{ t('common.warningText') }}</UITag>
      <div class="text-left my-3">
        {{ warningText }}
      </div>
      <span class="text-gray-700 font-bold">
        {{ t('common.confirmDeleteText') }}
      </span>
      <UIInput id="confirm-text" v-model="confirmText" :placeholder="deleteWord" />
    </UIModalContent>
    <template #footer>
      <UIModalFooter
        :positiveText="t('common.delete')"
        :negativeText="t('common.cancel')"
        :disabled="confirmText.toUpperCase() !== deleteWord"
        :loading="loading"
        @positive-click="emit('onClickDelete')"
        @negative-click="emit('closeDeleteModal')"
        id="modal-footer"
        type="error"
      ></UIModalFooter>
    </template>
  </UIModal>
</template>
