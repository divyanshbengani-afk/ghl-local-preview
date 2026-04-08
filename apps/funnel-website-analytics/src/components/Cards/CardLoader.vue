<script setup lang="ts">
import { UISkeleton } from '@platform-ui/ghl-ui'
</script>
<template>
  <UISpace horizontal class="flex align-start">
    <UISkeleton :width="50" :height="30" class="mr-2" round />
    <UISkeleton :width="30" :height="20" round />
  </UISpace>
</template>
