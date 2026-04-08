<script lang="ts" setup>
import { useVueI18n } from '@/plugin/vue-i18n'
import { Trash01Icon } from '@gohighlevel/ghl-icons/24/outline'
import { UIModal, UIModalFooter, UIModalHeader } from '@gohighlevel/ghl-ui'
const t = useVueI18n()
const props = defineProps({
  show: {
    type: Boolean,
    required: true,
  },
  id: {
    type: String,
    required: true,
  },
})

const emit = defineEmits(['remove', 'cancel'])

const remove = () => {
  emit('remove', props.id)
}

const cancel = () => {
  emit('cancel')
}
</script>
<template>
  <UIModal
    :width="544"
    :autoFocus="false"
    :maskClosable="false"
    :show="show"
    className="fixed top-10 left-0 right-0 flex justify-center"
  >
    <template #header>
      <UIModalHeader
        type="error"
        :title="t('common.ConfirmDelete')"
        :description="t('common.ConfirmDeleteDescription')"
        :icon="Trash01Icon"
        @close="cancel()"
        id="delete-confirm-modal-header"
      />
    </template>
    <template #footer>
      <UIModalFooter
        :positiveText="t('common.confirm')"
        :negativeText="t('common.cancel')"
        @positive-click="remove()"
        @negative-click="cancel()"
        id="delete-confirm-modal-footer"
        type="error"
      />
    </template>
  </UIModal>
</template>
