<script lang="ts" setup>
import { useVueI18n } from '@/plugin/vue-i18n'
import {
  Grid01Icon,
  PlusIcon,
  SearchLgIcon,
} from '@gohighlevel/ghl-icons/24/outline'
import {
  UIAvatar,
  UIButton,
  UITextLgMedium,
  UITextSmMedium,
} from '@gohighlevel/ghl-ui'
const t = useVueI18n()

defineProps<{
  emptyStateForSearchDomain?: boolean
}>()

defineEmits<{
  (e: 'onShowConnectDomain'): void
}>()
</script>
<template>
  <div
    class="flex justify-center items-center min-h-[400px]"
    v-if="emptyStateForSearchDomain"
  >
    <div class="flex w-[400px] flex-col gap-2 items-center justify-center">
      <UIAvatar :round="true" size="large" class="bg-primary-100">
        <SearchLgIcon class="w-4 h-4 stroke-primary-700" />
      </UIAvatar>
      <UITextLgMedium class="text-gray-900 font-semibold">
        {{ t('notFoundDomain') }}
      </UITextLgMedium>
      <UITextSmMedium class="text-gray-500 text-center">
        {{ t('notFoundDomainDescription') }}
      </UITextSmMedium>
    </div>
  </div>
  <div class="flex justify-center items-center min-h-[400px]" v-else>
    <div class="flex w-[400px] flex-col gap-2 items-center justify-center">
      <UIAvatar :round="true" size="large" class="bg-primary-100">
        <Grid01Icon class="w-4 h-4 stroke-primary-700" />
      </UIAvatar>
      <UITextLgMedium class="text-gray-900 font-semibold">
        {{ t('noConnectedProduct') }}
      </UITextLgMedium>
      <UITextSmMedium class="text-gray-500 text-center">
        {{ t('noConnectedProductDescription') }}
      </UITextSmMedium>
      <UIButton
        @click="$emit('onShowConnectDomain')"
        id="connect-product"
        data-testid="connect-product-button"
        type="primary"
      >
        <PlusIcon class="w-4 h-4 mr-2" />
        {{ t('connect') }}
      </UIButton>
    </div>
  </div>
</template>
