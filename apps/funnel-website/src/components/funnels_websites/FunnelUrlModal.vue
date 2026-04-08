<script lang="ts" setup>
import { useVueI18n } from '@/plugin/vue-i18n'
import {
  UIButton,
  UIModal,
  UIModalContent,
  UIModalHeader,
} from '@gohighlevel/ghl-ui'

const props = defineProps<{
  show: boolean
  entityName: string
  funnelLink: string
}>()
const emit = defineEmits<{
  (e: 'closeModal'): void
}>()

const t = useVueI18n()

const openFunnel = () => {
  window.open(props.funnelLink)
}
</script>

<template>
  <UIModal :show="show" id="delete-funnel-product-modal">
    <template #header>
      <UIModalHeader
        id="delete-funnel-header"
        type="primary"
        :title="t('common.whatIsTheUrl', { entityName: props.entityName })"
        @close="emit('closeModal')"
      >
      </UIModalHeader>
    </template>
    <UIModalContent class="py-3 bg-slate-100 text-center">
      <h4>{{ t('common.sendTrafficToFunnelUrl', { entityName }) }}</h4>
      <p class="py-2">
        {{ t('common.funnelUrlModalbodyText', { entityName }) }}.
      </p>
      <span>{{ funnelLink }}</span>
      <UIButton
        id="view-funnel"
        type="primary"
        class="ml-3"
        @click="openFunnel"
      >
        {{ t('common.view') }} {{ entityName }}
      </UIButton>
      <p class="py-2">
        {{ t('common.changeDomainPathInfo', { entityName }) }}
      </p>
    </UIModalContent>
  </UIModal>
</template>
