<!-- eslint-disable vue/multi-word-component-names -->
<script lang="ts" setup>
import AnalyticsComponent from '@/components/AnalyticsComponent.vue'
import namespace from '@/config/namespace'
import { setupVueI18n } from '@/plugin/vue-i18n'
import {
  disposePiniaStore,
  vueI18nUnregister,
} from '@gohighlevel/ghl-module-federation-plugin'
import '@platform-ui/ghl-ui/style.css'
import { HLContentWrap } from '@platform-ui/highrise'
import '@platform-ui/highrise/style.css'
import { onBeforeUnmount, provide } from 'vue'
import '../index.css'
import ResponsiveLayout from '../layout/ResponsiveLayout.vue'

const props = defineProps({
  emitter: Object,
  store: Object,
  locale: String,
})

setupVueI18n(props.locale)
// inject current route
provide('emitter', props.emitter)
provide('store', props.store)
provide('locale', props.locale)

/* DON't write any direct logics here because if we use 
composition here it won't be able to access providers
*/
// const locale = inject<any>('locale')

onBeforeUnmount(() => {
  vueI18nUnregister(props.locale, 'funnelWebsiteAnalytics')
  disposePiniaStore('funnelWebsiteAnalytics')
})
</script>
<template>
  <HLContentWrap
    :namespace="namespace"
    class="overflow-auto"
    :locale="props.locale"
  >
    <ResponsiveLayout>
      <AnalyticsComponent />
    </ResponsiveLayout>
  </HLContentWrap>
</template>
