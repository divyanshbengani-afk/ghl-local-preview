<script lang="ts" setup>
import DomainContainer from '@/components/DomainContainer.vue'
import { setupVueI18n } from '@/plugin/vue-i18n'
import { vueI18nUnregister } from '@gohighlevel/ghl-module-federation-plugin'
import { UIContentWrap } from '@gohighlevel/ghl-ui'
import '@gohighlevel/ghl-ui/dist/style.css'
import { onBeforeUnmount, provide } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import '../index.css'

const props = defineProps({
  emitter: Object,
  store: Object,
  locale: String,
})

setupVueI18n(props.locale)
// inject current route
const route = useRoute()
const router = useRouter()
provide('route', route)
provide('router', router)
provide('emitter', props.emitter)
provide('store', props.store)
provide('locale', props.locale)

/* DON't write any direct logics here because if we use 
composition here it won't be able to access providers
*/
onBeforeUnmount(() => {
  vueI18nUnregister(props.locale, 'domainResellingApp')
})
</script>
<template>
  <UIContentWrap :locale="locale" :fullScreen="false" class="domainReselling">
    <DomainContainer />
  </UIContentWrap>
</template>
