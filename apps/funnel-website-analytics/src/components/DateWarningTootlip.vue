<script setup>
  import { useVueI18n } from '@/plugin/vue-i18n'
import { InfoCircleIcon } from '@gohighlevel/ghl-icons/24/outline'
import { HLTooltip } from '@platform-ui/highrise'

  defineProps({
    date: {
      type: String,
      required: true,
    },
    unkownTooltip: {
      type: Boolean,
      default: false,
    },
  })

  const t = useVueI18n()
</script>
<template>
  <HLTooltip placement="top" variant="dark">
    <template #trigger>
      <InfoCircleIcon class="w-5 h-5 text-[#F79009]" />
    </template>
    <div v-if="unkownTooltip" class="text-center">
      <div>
        {{ t('statsDataWarningTitle', [date]) }}
      </div>
      <div>{{ t('statsDataWarningSubtext') }}</div>
    </div>
    <div v-else class="text-center">
      {{ t('statsDataWarning', [date]) }}
    </div>
  </HLTooltip>
</template>
