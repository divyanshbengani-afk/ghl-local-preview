<script setup lang="ts">
import { UICard, UISkeleton } from '@gohighlevel/ghl-ui'
</script>

<template>
  <UICard
    class="h-[120px]"
    v-for="i in 2"
    :key="i"
    data-testid="domain-hub-card-loader"
  >
    <div class="grid w-full grid-cols-7 gap-4">
      <div class="flex items-center col-span-2 gap-4">
        <UISkeleton class="w-5 h-5" :circle="true" :animated="true" />
        <div class="flex flex-col w-full gap-2">
          <UISkeleton class="w-3/4 h-6" :animated="true" />
          <UISkeleton class="w-1/2 h-4" :animated="true" />
        </div>
      </div>
      <div class="flex flex-col w-full col-span-2 gap-2">
        <UISkeleton class="w-1/4 h-4" :animated="true" />
        <div class="flex flex-col gap-1">
          <UISkeleton class="w-3/4 h-4" :animated="true" />
          <UISkeleton class="w-1/2 h-4" :animated="true" />
        </div>
      </div>
      <div class="flex flex-col col-span-2 gap-2">
        <UISkeleton class="w-1/4 h-4" :animated="true" />
        <div class="flex flex-wrap gap-2">
          <UISkeleton class="w-1/4 h-6" :animated="true" />
          <UISkeleton class="w-1/4 h-6" :animated="true" />
          <UISkeleton class="w-1/4 h-6" :animated="true" />
        </div>
      </div>
      <div class="col-span-1">
        <div class="flex flex-col items-end gap-3">
          <UISkeleton class="w-24 h-10" :animated="true" />
        </div>
      </div>
    </div>
  </UICard>
</template>

<style scoped>
/* Add any additional styling here if needed */
</style>
