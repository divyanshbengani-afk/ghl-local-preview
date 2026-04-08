<script lang="ts" setup>
import FunnelWebsiteTable from '@/components/funnels_websites/FunnelWebsiteTable.vue'
import { setupVueI18n } from '@/plugin/vue-i18n'
import { FUNNEL_TYPE } from '@/types'
import { UIContentWrap } from '@gohighlevel/ghl-ui'
import '@gohighlevel/ghl-ui/dist/style.css'
import { provide } from 'vue'
import '../index.css'
import ResponsiveLayout from '../layout/ResponsiveLayout.vue'

const props = defineProps({
  emitter: Object,
  store: Object,
  isFunnelAICopilotEnabled: Boolean,
  locale: String,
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
</script>
<template>
  <UIContentWrap :locale="locale">
    <ResponsiveLayout>
      <FunnelWebsiteTable
        :type="FUNNEL_TYPE.WEBSITE"
        :isFunnelAICopilotEnabled="isFunnelAICopilotEnabled"
      />
    </ResponsiveLayout>
  </UIContentWrap>
</template>
