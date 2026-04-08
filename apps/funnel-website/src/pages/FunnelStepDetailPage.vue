<script lang="ts" setup>
import FunnelDetailPage from '@/components/funnels_websites/FunnelDetailPage.vue'
import { setupVueI18n } from '@/plugin/vue-i18n'
import { UIContentWrap } from '@gohighlevel/ghl-ui'
import '@gohighlevel/ghl-ui/dist/style.css'
import { provide } from 'vue'
import '../index.css'
import ResponsiveLayout from '../layout/ResponsiveLayout.vue'

const props = defineProps({
  emitter: Object,
  store: Object,
  user: Object,
  locale: String,
})

setupVueI18n(props.locale)
// inject current route
provide('emitter', props.emitter)
provide('store', props.store)
provide('user', props.user)
provide('locale', props.locale)

/* DON't write any direct logics here because if we use 
composition here it won't be able to access providers
*/
</script>
<template>
  <UIContentWrap class="p-3 h-full overflow-auto" :locale="locale">
    <ResponsiveLayout>
      <FunnelDetailPage />
    </ResponsiveLayout>
  </UIContentWrap>
</template>
