<script lang="ts" setup>
import { setupVueI18n } from '@/plugin/vue-i18n'
import { FUNNEL_TYPE } from '@/types'
import { vueI18nUnregister } from '@gohighlevel/ghl-module-federation-plugin'
import { UIContentWrap } from '@gohighlevel/ghl-ui'
import '@gohighlevel/ghl-ui/dist/style.css'
import { onBeforeUnmount, provide } from 'vue'
import FunnelWebsiteTable from '../components/funnels_websites/FunnelWebsiteTable.vue'
import '../index.css'
import ResponsiveLayout from '../layout/ResponsiveLayout.vue'

const props = defineProps({
  locale: String,
  emitter: Object,
  store: Object,
  isFunnelAICopilotEnabled: Boolean,
})

setupVueI18n(props.locale)
// inject current route
provide('emitter', props.emitter)
provide('store', props.store)
provide('locale', props.locale)

// onMounted(() => {
//   setTimeout(() => {
//     props.emitter.emit('foo', 'Testing fooo event')
//   }, 10000)
// })

/* DON't write any direct logics here because if we use 
composition here it won't be able to access providers
*/
onBeforeUnmount(() => {
  vueI18nUnregister(props.locale, 'funnelWebsiteApp')
})
</script>
<template>
  <UIContentWrap :locale="locale">
    <ResponsiveLayout>
      <FunnelWebsiteTable
        :type="FUNNEL_TYPE.FUNNEL"
        :isFunnelAICopilotEnabled="isFunnelAICopilotEnabled"
      />
    </ResponsiveLayout>
  </UIContentWrap>
</template>
