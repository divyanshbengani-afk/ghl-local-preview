<script lang="ts" setup>
import { useVueI18n } from '@/plugin/vue-i18n'
import {
  UIModal,
  UIModalContent,
  UIModalHeader,
  UIProgress,
  UITextMdMedium,
  UITextXsMedium,
} from '@gohighlevel/ghl-ui'
import { computed, onUnmounted, ref, watch } from 'vue'
import CreateStoreLoaderIcon1 from '../../assets/img/store/artwork-ecomm-loader1.png'
import CreateStoreLoaderIcon2 from '../../assets/img/store/artwork-ecomm-loader2.png'
import CreateStoreLoaderIcon3 from '../../assets/img/store/artwork-ecomm-loader3.png'

const t = useVueI18n()
const props = defineProps<{
  showModal: boolean
}>()

const progress = ref(0)

let interval = null

watch(
  () => props.showModal,
  newVal => {
    if (newVal) {
      interval = setInterval(() => {
        if (progress.value < 66) {
          progress.value = progress.value + 33
        } else {
          progress.value = progress.value + 1
        }
      }, 2000)
    } else {
      clearInterval(interval)
    }
  }
)

onUnmounted(() => {
  clearInterval(interval)
})

const imageData = computed(() => {
  if (progress.value < 33) {
    return {
      src: CreateStoreLoaderIcon1,
      alt: t('store.preparingStoreLayout'),
      text: t('store.preparingStoreLayout'),
      progress: '1/3',
    }
  } else if (progress.value < 66) {
    return {
      src: CreateStoreLoaderIcon2,
      alt: t('store.configuringStoreComponents'),
      text: t('store.configuringStoreComponents'),
      progress: '2/3',
    }
  } else {
    return {
      src: CreateStoreLoaderIcon3,
      alt: t('store.optimizingStorePages'),
      text: t('store.optimizingStorePages'),
      progress: '3/3',
    }
  }
})
</script>
<template>
  <UIModal :show="showModal" id="hl-create-store-modal" :width="500">
    <template #header>
      <UIModalHeader id="create-store-header" type="primary">
        <template #customHeader> </template>
      </UIModalHeader>
    </template>
    <UIModalContent class="py-0 flex items-center">
      <Transition name="fade" mode="out-in">
        <img
          :key="imageData.src"
          :src="imageData.src"
          width="90"
          height="90"
          :alt="imageData.alt"
        />
      </Transition>
      <div class="w-3/5 ml-4">
        <UITextMdMedium class="mb-3">{{
          t('store.addingStore')
        }}</UITextMdMedium>
        <UIProgress
          :percentage="progress"
          indicator-placement="outside"
          :show-indicator="false"
          type="line"
          :processing="true"
        />
        <UITextXsMedium class="mb-3 mt-3">{{ imageData.text }}</UITextXsMedium>
      </div>
      <UITextXsMedium class="mb-3 mt-2 ml-3">{{
        imageData.progress
      }}</UITextXsMedium>
    </UIModalContent>
  </UIModal>
</template>
