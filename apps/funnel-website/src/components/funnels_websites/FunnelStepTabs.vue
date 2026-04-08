<script lang="ts" setup>
import { UITab, UITabs } from '@gohighlevel/ghl-ui'
import { ref, watch } from 'vue'

const props = defineProps<{
  tabs: any
  activeTab: string
}>()

const emit = defineEmits<{
  (e: 'onTabClick', payload: string): void
}>()
const tab = ref(props.activeTab)

watch(
  () => props.activeTab,
  newValue => {
    if (newValue) tab.value = newValue
  }
)
</script>
<template>
  <div class="mt-3" id="tabs">
    <UITabs
      type="line"
      v-model:value="tab"
      @update:value="e => emit('onTabClick', e)"
    >
      <UITab
        :name="link.id"
        :tab="link.text"
        v-for="link in tabs"
        :key="link.id"
      >
        {{ link.text }}
      </UITab>
    </UITabs>
  </div>
</template>
<style>
.n-tabs .n-tabs-tab-pad {
  width: 20px;
}
</style>
