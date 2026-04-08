<script lang="ts" setup>
import { useVueI18n } from '@/plugin/vue-i18n'
import { SecurityHeader } from '@/types'
import {
  UIButton,
  UIForm,
  UIFormItem,
  UIInput,
  UIModal,
  UIModalContent,
  UIModalHeader,
} from '@gohighlevel/ghl-ui'
import { PropType, ref, watch } from 'vue'

const t = useVueI18n()

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  header: {
    type: Object as PropType<SecurityHeader>,
  },
})

const emit = defineEmits(['close', 'add', 'update'])

const key = ref('')
const value = ref('')

const reset = () => {
  key.value = ''
  value.value = ''
}
const close = () => {
  reset()
  emit('close')
}

watch(
  () => props.show,
  newValue => {
    if (newValue && props.header) {
      key.value = props.header.key
      value.value = props.header.value
    } else {
      reset()
    }
  }
)

const upsertHeader = () => {
  if (props.header?.key) {
    emit('update', { key: key.value, value: value.value })
  } else {
    emit('add', { key: key.value, value: value.value })
  }
  close()
}
</script>
<template>
  <UIModal
    :show="show"
    :width="544"
    :maskClosable="false"
    id="upsert-security-header-modal"
  >
    <template #header>
      <UIModalHeader
        id="modal-header"
        type="success"
        :title="t('headers.addCustomHeaders')"
        @close="close"
      />
    </template>
    <UIModalContent>
      <UIForm id="modal-form">
        <UIFormItem :label="t('headers.headerLabel')">
          <UIInput
            v-model="key"
            :disabled="header"
            :placeholder="t('headers.headerPlaceholder')"
            id="modal-form-key"
            type="text"
          />
        </UIFormItem>
        <UIFormItem :label="t('common.value')">
          <UIInput
            v-model="value"
            :placeholder="t('headers.valuePlaceholder')"
            type="textarea"
            id="modal-form-value"
          />
        </UIFormItem>
      </UIForm>
    </UIModalContent>
    <template #footer>
      <div class="flex items-center justify-between">
        <div class="flex items-center">
          <a
            href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers#security"
            target="_blank"
          >
            {{ t('headers.help') }}
          </a>
        </div>
        <div class="flex items-center">
          <UIButton
            id="close-modal-button"
            type="default"
            class="mr-2"
            size="medium"
            @click="close"
            >{{ t('common.cancel') }}</UIButton
          >
          <UIButton
            id="upsert-modal-button"
            type="primary"
            size="medium"
            @click="upsertHeader"
            :disabled="!key || !value"
            >{{ header ? t('common.update') : t('common.create') }}</UIButton
          >
        </div>
      </div>
    </template>
  </UIModal>
</template>
