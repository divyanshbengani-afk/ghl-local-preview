<script setup lang="ts">
import ProductStore from 'productsApp/ProductStore'
import { createApp } from 'productsApp/vue3'
import { inject, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const store = inject<any>('store')
const router = useRouter()
const emitter = inject<any>('emitter')
const route = useRoute()
const productsApp = ref()

const mountApp = async () => {
  try {
    if (productsApp.value?.unmount) productsApp.value?.unmount()
    window['productsAppInstance'] = null
    productsApp.value = createApp(ProductStore, {
      locationId: route.params.location_id,
      router,
      emitter,
      locale: store.language,
      storeId: route.params.funnel_id,
    })

    window['productsAppInstance'] = productsApp.value
    productsApp.value?.mount('#ProductStore')
  } catch (error) {
    console.error(error)
  }
}

onMounted(mountApp)

onBeforeUnmount(() => {
  productsApp.value?.unmount()
  window['productsAppInstance'] = null
})
</script>
<template>
  <div id="ProductStore"></div>
</template>
