<script setup lang="ts">
import { UISkeleton } from '@gohighlevel/ghl-ui'
</script>

<template>
  <div class="flex items-center justify-between gap-2 px-3 py-[0.75rem] mb-8">
    <div class="flex items-center gap-2">
      <UISkeleton class="w-5 h-5 rounded-lg" :animated="true" />
      <UISkeleton class="w-[620px] h-5 rounded-lg" :animated="true" />
    </div>
    <div class="flex items-center">
      <UISkeleton class="w-5 h-5 rounded-lg" :animated="true" />
    </div>
  </div>
</template>
