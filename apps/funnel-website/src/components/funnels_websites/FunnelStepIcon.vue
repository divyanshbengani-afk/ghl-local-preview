<script lang="ts" setup>
import { Mail01Icon } from '@gohighlevel/ghl-icons/24/outline'
defineProps({
  isActive: {
    type: Boolean,
    default: false,
  },
  showArrow: {
    type: Boolean,
    default: true,
  },
})
</script>
<template>
  <div :class="['relative', !isActive ? 'border-b-slate-300 border-b' : '']">
    <Mail01Icon
      :class="[
        'step-icon stroke-2 py-5 px-4',
        isActive
          ? 'stroke-green-500 bg-emerald-100'
          : ' bg-blue-100 stroke-blue-600',
      ]"
    />
    <div
      v-if="showArrow"
      :class="[
        'arrow inline-block w-0 h-0 border-solid absolute left-0 right-0 m-auto border-x-transparent border-b-transparent',
        isActive ? 'border-t-green-500' : 'border-t-blue-300',
      ]"
    />
  </div>
</template>
<style scoped>
.step-icon {
  height: 3.6rem;
  width: 3.5rem;
}
.step-icon-active {
  background: #c4efc5;
}
.arrow {
  border-width: 10px 10px 0 10px;
  bottom: -10px;
  z-index: 2;
}
</style>
