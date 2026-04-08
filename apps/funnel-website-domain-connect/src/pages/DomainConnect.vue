<script lang="ts" setup>
import DomainConnectModal from '@/components/domain_connect/DomainConnectModal.vue'
import { setupVueI18n } from '@/plugin/vue-i18n'
import {
  DOMAIN_CONNECT_PRODUCT_TYPES,
  DomainConnectConfigurationInterface,
} from '@/types'
import { vueI18nUnregister } from '@gohighlevel/ghl-module-federation-plugin'
import '@gohighlevel/ghl-ui/dist/style.css'
import { onUnmounted, provide, reactive, ref } from 'vue'
import '../index.css'

const props = defineProps({
  emitter: Object,
  store: Object,
  locale: String,
})

setupVueI18n(props.locale)
// inject current route
provide('emitter', props.emitter)
provide('store', props.store)

/* DON't write any direct logics here because if we use 
composition here it won't be able to access providers
*/
const showModal = ref(false)
const configuration = reactive<DomainConnectConfigurationInterface>({
  team: DOMAIN_CONNECT_PRODUCT_TYPES.FUNNELWEBSITE,
  addRootOrWWW: true,
  allowOnlySubdomain: false,
  prefillDomain: undefined,
})

const closeDomainConnectModal = () => {
  showModal.value = false
}

onUnmounted(() => {
  vueI18nUnregister(props.locale, 'domainConnectApp')
  closeDomainConnectModal()
})

props.emitter?.on(
  'domain-connect-show',
  (payload: DomainConnectConfigurationInterface) => {
    showModal.value = true
    configuration.team = payload.team
    configuration.addRootOrWWW = payload?.addRootOrWWW ?? false
    configuration.allowOnlySubdomain = payload?.allowOnlySubdomain ?? false
    configuration.prefillDomain = payload?.prefillDomain ?? undefined
    configuration.migrateDomain = payload?.migrateDomain ?? undefined
    if (payload.allowOnlySubdomain || payload.migrateDomain) {
      configuration.addRootOrWWW = false
    }
  }
)
</script>
<template>
  <DomainConnectModal
    :configuration="configuration"
    :showModal="showModal"
    @close="closeDomainConnectModal"
  />
</template>
