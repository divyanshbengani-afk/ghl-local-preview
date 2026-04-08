<script setup lang="ts">
import { inject, onMounted, markRaw, ref } from 'vue'
import { initRemoteApps } from '@/config/remoteApp'
import { defineAsyncMicroApp } from '@gohighlevel/ghl-module-federation-plugin'

initRemoteApps()
const store = inject<any>('store')
const emitter = inject<any>('emitter')
const locale = inject<string>('locale')
const funnelWebsiteDomainApp = ref()
const domainActionProps = ref({})

const mountApp = async () => {
  const scopeStore = {
    company: store.state.company.company,
    sidebarv2: store.state.sidebarv2,
    user: store.state.user,
    language: locale,
  }
  try {
    const [DomainActionModal] = await defineAsyncMicroApp(
      'funnelWebsiteDomainApp',
      ['DomainActionModal']
    )
    domainActionProps.value = {
      emitter,
      store: scopeStore,
      locale: locale || 'en-US',
    }
    funnelWebsiteDomainApp.value = markRaw(DomainActionModal)
  } catch (error) {
    console.error(error)
  }
}

onMounted(mountApp)
</script>
<template>
  <div id="funnelDomainApp">
    <component
      :is="funnelWebsiteDomainApp"
      v-bind="domainActionProps"
      v-if="funnelWebsiteDomainApp"
    />
  </div>
</template>
