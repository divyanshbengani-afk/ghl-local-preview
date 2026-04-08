<script lang="ts" setup>
import { useVueI18n } from '@/plugin/vue-i18n'
import { InfoCircleIcon } from '@gohighlevel/ghl-icons/24/outline'
import {
  UIModal,
  UIModalContent,
  UIModalFooter,
  UIModalHeader,
} from '@platform-ui/ghl-ui'

const t = useVueI18n()

defineProps<{
  show: boolean
  loading: boolean
}>()
const emit = defineEmits<{
  (e: 'closeModal'): void
  (e: 'onClickReset'): void
}>()
</script>

<template>
  <UIModal
    :show="show"
    @update:show="emit('closeModal')"
    id="delete-funnel-stats-modal"
  >
    <template #header>
      <UIModalHeader
        id="delete-funnel-header"
        type="primary"
        :title="t('common.resetStats')"
        @close="emit('closeModal')"
      >
      </UIModalHeader>
    </template>
    <UIModalContent class="pt-0">
      <div class="text-base flex items-center">
        <InfoCircleIcon class="h-4 w-4 mr-2" />{{
          t('common.deleteStatsWarning1')
        }}
      </div>
      <!-- <span class="text-red-500 text-base">{{ t('common.note') }}</span>
      {{ t('common.deleteStatsWarning2') }} -->
    </UIModalContent>
    <template #footer>
      <UIModalFooter
        :positive-text="t('common.delete')"
        :negativeText="t('common.cancel')"
        :loading="loading"
        @positive-click="emit('onClickReset')"
        @negative-click="emit('closeModal')"
        id="modal-footer"
        type="error"
      >
      </UIModalFooter>
    </template>
  </UIModal>
</template>
<style></style>
