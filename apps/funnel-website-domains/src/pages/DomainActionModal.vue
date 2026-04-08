<script lang="ts" setup>
import DomainActionItem from '@/components/DomainActionItem.vue'
import { setupVueI18n } from '@/plugin/vue-i18n'
import { vueI18nUnregister } from '@gohighlevel/ghl-module-federation-plugin'
import { UIContentWrap } from '@gohighlevel/ghl-ui'
import '@gohighlevel/ghl-ui/dist/style.css'
import { onBeforeUnmount, provide } from 'vue'
import '../index.css'
const props = defineProps({
  emitter: Object,
  store: Object,
  locale: String,
})
setupVueI18n(props.store)
// inject current route
provide('emitter', props.emitter)
provide('store', props.store)
/* DON't write any direct logics here because if we use 
composition here it won't be able to access providers
*/
onBeforeUnmount(() => {
  vueI18nUnregister(props.locale, 'funnelWebsiteDomainApp')
})
</script>
<template>
  <UIContentWrap :fullScreen="true" :locale="locale">
    <DomainActionItem />
  </UIContentWrap>
</template>
