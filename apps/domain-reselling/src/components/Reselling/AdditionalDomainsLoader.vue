<script setup lang="ts">
import { UISkeleton } from '@gohighlevel/ghl-ui'

defineProps<{
  isPurchasePopupModalOpen?: boolean
}>()
</script>

<template>
  <div
    class="flex flex-col gap-2 rounded-xl"
    :class="[isPurchasePopupModalOpen ? 'bg-white' : 'bg-gray-50']"
  >
    <div class="flex justify-start items-center">
      <UISkeleton class="w-[356px] h-5 rounded-xl" :animated="true" />
    </div>
    <div class="flex justify-between items-center">
      <div class="flex gap-2 items-center">
        <div class="max-w-[250px]">
          <UISkeleton class="w-32 h-5 rounded-xl" :animated="true" />
        </div>
        <div v-for="i in 3" :key="i" class="py-2 rounded-3xl">
          <UISkeleton class="w-16 h-5 rounded-xl" :animated="true" />
        </div>
      </div>
      <UISkeleton class="w-[88px] h-5 rounded-xl" :animated="true" />
    </div>
  </div>
</template>

<style scoped>
.animate-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}
</style>
