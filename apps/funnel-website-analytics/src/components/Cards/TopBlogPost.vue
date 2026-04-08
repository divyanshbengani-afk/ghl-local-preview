<script setup>
import blogPostDefault from '@/assets/img/blog_post_default.png'
import { useVueI18n } from '@/plugin/vue-i18n'
import { InfoCircleIcon } from '@gohighlevel/ghl-icons/24/outline'
import { UICard, UISpin, UITextLgMedium } from '@platform-ui/ghl-ui'
import { HLTooltip } from '@platform-ui/highrise'
import { ref } from 'vue'

const t = useVueI18n()

const props = defineProps({
  header: {
    type: String,
  },
  columnNames: {
    type: Array,
  },
  tableData: {
    type: Array,
    default: () => [],
  },
  showProgress: {
    type: Boolean,
    default: false,
  },
  dataLoading: {
    type: Boolean,
    default: false,
  },
  showIcon: {
    type: Boolean,
    default: false,
  },
  assetType: {
    type: String,
    default: '',
  },
})

// Track image load errors for each post
const imageErrors = ref(new Set())

const handleImageError = index => {
  imageErrors.value.add(index)
}

const shouldShowDefaultImage = (post, index) => {
  return !post.image || imageErrors.value.has(index)
}
</script>

<template>
  <UICard>
    <div class="flex items-center space-x-2 mb-3">
      <UITextLgMedium class="text-gray-900">
        {{ header }}
      </UITextLgMedium>

      <!-- Tooltip placed next to the text with space -->
      <HLTooltip placement="top" variant="dark">
        <template #trigger>
          <InfoCircleIcon class="w-5 h-5 text-[#F79009]" />
        </template>
        {{ t('statsDataWarning', [t('statsDataWarningDate')]) }}
      </HLTooltip>
    </div>
    <div
      class="overflow-x-auto max-w-full scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 hover:scrollbar-thumb-gray-400"
    >
      <div
        v-if="dataLoading"
        class="flex justify-center items-center h-[260px]"
      >
        <UISpin size="small" />
      </div>
      <div v-else class="flex gap-4 pb-4">
        <div
          v-for="(post, index) in tableData"
          :key="post.name"
          class="flex flex-col border border-gray-200 flex-shrink-0 w-[200px] h-[260px] rounded-bl-[8px] rounded-br-[8px]"
        >
          <div>
            <img
              v-if="!shouldShowDefaultImage(post, index)"
              :src="post.image"
              :alt="t('media.blogImageAlt')"
              class="w-[200px] h-[200px] object-cover"
              @error="handleImageError(index)"
            />
            <img
              v-else
              :src="blogPostDefault"
              :alt="t('media.blogImageAlt')"
              class="w-[200px] h-[200px] object-cover"
            />
          </div>
          <div class="p-2">
            <span class="text-gray-900 text-[14px] font-medium">
              {{
                post.name.length > 40
                  ? post.name.substring(0, 40) + '...'
                  : post.name
              }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </UICard>
</template>

<style scoped></style>
