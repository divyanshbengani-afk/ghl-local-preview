<script setup lang="ts">
import { useVueI18n } from '@/plugin/vue-i18n'
import { DOMAIN_HUB_CONNECTED_PRODUCT_TYPE } from '@/types/domain-hub'
import { UITextLgMedium, UITextSmNormal } from '@gohighlevel/ghl-ui'
import { onMounted, ref } from 'vue'

const props = defineProps<{
  product: DOMAIN_HUB_CONNECTED_PRODUCT_TYPE
}>()

const t = useVueI18n()
const title = ref('')
const description = ref('')

const getHeaderData = (product: DOMAIN_HUB_CONNECTED_PRODUCT_TYPE) => {
  switch (product) {
    case DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.SITES: {
      title.value = t('connectDomainTemplateHeadline')
      description.value = t('connectDomainTemplateDescription')
      break
    }
    default: {
      title.value = ''
      description.value = ''
      break
    }
  }
}

onMounted(() => {
  getHeaderData(props.product)
})
</script>

<template>
  <slot name="header" />
  <div class="max-w-3xl mx-auto">
    <div class="flex">
      <div class="flex flex-col">
        <UITextLgMedium class="font-semibold text-gray-900">
          {{ title }}
        </UITextLgMedium>
        <UITextSmNormal class="text-gray-600">
          {{ description }}
        </UITextSmNormal>
      </div>
    </div>
    <hr class="h-px mt-8 mb-0 bg-gray-200 border-0" />
    <div>
      <slot name="content" />
    </div>
  </div>
</template>

<style scoped></style>
