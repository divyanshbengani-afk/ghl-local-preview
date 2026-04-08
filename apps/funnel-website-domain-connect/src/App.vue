<script setup lang="ts">
import { useVueI18n } from './plugin/vue-i18n'

const t = useVueI18n()
</script>

<template>
  <div class="text-primary-500">{{ t('testBuildLabel') }}</div>
</template>

<style scoped></style>
