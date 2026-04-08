<script lang="ts" setup>
import { UIModal, UIModalContent, UIModalFooter } from '@gohighlevel/ghl-ui'
import { computed, inject } from 'vue'
import { useRouter } from 'vue-router'
import { useVueI18n } from '../plugin/vue-i18n'

defineProps({
  show: {
    type: Boolean,
  },
})

const t = useVueI18n()
const emit = defineEmits(['update:show'])
const store = inject<any>('store')
const router = useRouter()
const sidebarVersion = store.sidebarv2.version

const positiveText = computed(() => {
  return `${t('modals.takeMeToRedirects')}`
})

const cancelCallback = () => {
  emit('update:show', false)
}

const submitCallback = async () => {
  if (sidebarVersion === 'v2') router.push({ name: 'redirect-settings-v2' })
  else router.push({ name: 'redirect_settings' })
  emit('update:show', false)
}
</script>
<template>
  <UIModal :show="show" @update:show="cancelCallback" id="redirect-modal">
    <UIModalContent class="pt-0">
      {{ t('modals.redirectModalText') }}
    </UIModalContent>
    <template #footer>
      <UIModalFooter
        :positiveText="positiveText"
        :negativeText="`${t('common.cancel')}`"
        @positive-click="submitCallback"
        @negative-click="cancelCallback"
        id="modal-footer"
        data-testid="redirect-exists-footer"
        type="primary"
      >
      </UIModalFooter>
    </template>
  </UIModal>
</template>
<style>
#redirect-modal .hl-modal-content {
  padding-top: 0;
}
</style>
