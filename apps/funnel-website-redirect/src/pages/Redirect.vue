<script lang="ts" setup>
import RedirectTable from '@/components/redirects/RedirectTable.vue'
import { setupVueI18n } from '@/plugin/vue-i18n'
import { vueI18nUnregister } from '@gohighlevel/ghl-module-federation-plugin'
import { UIContentWrap } from '@gohighlevel/ghl-ui'
import '@gohighlevel/ghl-ui/dist/style.css'
import { onBeforeUnmount, provide } from 'vue'
import '../index.css'
import ListLayout from '../layout/ListLayout.vue'

const props = defineProps({
  emitter: Object,
  store: Object,
  locale: String,
})

setupVueI18n(props.locale)
// inject current route
provide('emitter', props.emitter)
provide('store', props.store)

onBeforeUnmount(() => {
  vueI18nUnregister(props.locale, 'redirectApp')
})

/* DON't write any direct logics here because if we use 
composition here it won't be able to access providers
*/
</script>
<template>
  <UIContentWrap :locale="locale">
    <ListLayout>
      <RedirectTable />
    </ListLayout>
  </UIContentWrap>
</template>
