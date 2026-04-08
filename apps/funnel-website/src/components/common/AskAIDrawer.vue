<script setup lang="ts">
// External Imports
import { useVueI18n } from '@/plugin/vue-i18n'
import { XCloseIcon, Send01Icon, RefreshCcw02Icon } from '@gohighlevel/ghl-icons/24/outline'
import { UIButton } from '@gohighlevel/ghl-ui'
import { ref, watch, nextTick } from 'vue'

// Type Definitions
interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

interface Props {
  isOpen: boolean
  context?: 'funnel' | 'website' | 'analytics'
  funnelName?: string
}

// Props & Emits
const props = withDefaults(defineProps<Props>(), {
  context: 'funnel',
  funnelName: '',
})
const emit = defineEmits<{ (e: 'close'): void }>()

// State
const t = useVueI18n()
const inputText = ref('')
const messages = ref<ChatMessage[]>([])
const isThinking = ref(false)
const chatBodyRef = ref<HTMLElement | null>(null)

const MOCK_RESPONSES: string[] = [
  'Based on your funnel data, the biggest drop-off point is between Step 1 (Opt-in) and Step 2 (Sales Page). I'd recommend A/B testing your headline on Step 2 to reduce abandonment.',
  'Your conversion rate of 31.8% is slightly below the industry average of 33–35% for lead-gen funnels. The top opportunity is to improve the mobile experience on your opt-in page — 62% of your traffic is desktop but mobile converts at only 24%.',
  'Your top traffic source is Google / Organic at 38%. I'd recommend increasing budget on Google Ads to capture more of this high-intent audience and improve overall volume.',
  'The average time on page of 3m 02s is a positive signal — visitors are engaging with your content. Consider adding a stronger call-to-action above the fold to convert this attention into opt-ins.',
]

// Methods
const scrollToBottom = async () => {
  await nextTick()
  if (chatBodyRef.value) {
    chatBodyRef.value.scrollTop = chatBodyRef.value.scrollHeight
  }
}

const sendMessage = async () => {
  const text = inputText.value.trim()
  if (!text || isThinking.value) return

  messages.value = [...messages.value, { role: 'user', content: text }]
  inputText.value = ''
  isThinking.value = true
  await scrollToBottom()

  // Mock AI response with delay
  await new Promise(resolve => setTimeout(resolve, 1400))
  const randomResponse = MOCK_RESPONSES[Math.floor(Math.random() * MOCK_RESPONSES.length)]
  messages.value = [...messages.value, { role: 'assistant', content: randomResponse }]
  isThinking.value = false
  await scrollToBottom()
}

const clearChat = () => {
  messages.value = []
  inputText.value = ''
}

const handleKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    sendMessage()
  }
}

const handleClose = () => emit('close')

// Seed welcome message when opened
watch(
  () => props.isOpen,
  (val) => {
    if (val && messages.value.length === 0) {
      const contextName = props.funnelName || (props.context === 'analytics' ? 'your analytics' : 'this funnel')
      messages.value = [{
        role: 'assistant',
        content: `Hi! I'm your AI analyst. Ask me anything about ${contextName} — performance, drop-offs, traffic sources, or improvement ideas.`,
      }]
    }
  }
)
</script>

<template>
  <!-- Backdrop -->
  <Transition name="fade">
    <div
      v-if="props.isOpen"
      class="fixed inset-0 bg-black/20 z-40"
      @click="handleClose"
    />
  </Transition>

  <!-- Drawer panel -->
  <Transition name="slide-right">
    <div
      v-if="props.isOpen"
      id="ask-ai-drawer"
      class="fixed top-0 right-0 h-full w-[460px] max-w-full bg-white border-l border-gray-200 shadow-2xl z-50 flex flex-col"
    >
      <!-- Header -->
      <div class="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <div class="flex items-center gap-2">
          <span class="text-blue-600 text-base leading-none">✦</span>
          <span class="font-semibold text-gray-900 text-sm">{{ t('ai.askAI') }}</span>
          <span class="text-xs text-gray-400 font-normal">{{ t('ai.poweredBy') }}</span>
        </div>
        <div class="flex items-center gap-2">
          <button
            class="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded"
            :title="t('ai.clearChat')"
            @click="clearChat"
          >
            <RefreshCcw02Icon class="w-4 h-4" />
          </button>
          <button
            class="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded"
            :title="t('common.close')"
            @click="handleClose"
          >
            <XCloseIcon class="w-5 h-5" />
          </button>
        </div>
      </div>

      <!-- Suggested prompts (shown when no user messages) -->
      <div
        v-if="messages.length <= 1"
        class="px-5 py-3 flex flex-col gap-2"
      >
        <p class="text-xs text-gray-400 font-medium uppercase tracking-wide mb-1">{{ t('ai.suggestedPrompts') }}</p>
        <button
          v-for="prompt in [
            t('ai.prompt.dropoff'),
            t('ai.prompt.improve'),
            t('ai.prompt.traffic'),
          ]"
          :key="prompt"
          class="text-left text-sm text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-100 rounded-lg px-3 py-2 transition-colors"
          @click="inputText = prompt; sendMessage()"
        >
          {{ prompt }}
        </button>
      </div>

      <!-- Chat body -->
      <div
        ref="chatBodyRef"
        class="flex-1 overflow-y-auto px-5 py-3 flex flex-col gap-3"
      >
        <div
          v-for="(msg, idx) in messages"
          :key="idx"
          :class="[
            'flex',
            msg.role === 'user' ? 'justify-end' : 'justify-start',
          ]"
        >
          <div
            :class="[
              'max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed',
              msg.role === 'user'
                ? 'bg-blue-600 text-white rounded-br-sm'
                : 'bg-gray-100 text-gray-800 rounded-bl-sm',
            ]"
          >
            {{ msg.content }}
          </div>
        </div>

        <!-- Thinking indicator -->
        <div v-if="isThinking" class="flex justify-start">
          <div class="bg-gray-100 rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-1.5">
            <span
              v-for="i in 3"
              :key="i"
              class="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"
              :style="{ animationDelay: `${(i - 1) * 0.15}s` }"
            />
          </div>
        </div>
      </div>

      <!-- Input -->
      <div class="px-5 py-4 border-t border-gray-100">
        <div class="flex items-end gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2">
          <textarea
            v-model="inputText"
            :placeholder="t('ai.inputPlaceholder')"
            rows="1"
            class="flex-1 bg-transparent resize-none text-sm text-gray-800 placeholder-gray-400 outline-none leading-relaxed max-h-28"
            @keydown="handleKeydown"
          />
          <UIButton
            id="ask-ai-send-btn"
            type="primary"
            size="small"
            :disabled="!inputText.trim() || isThinking"
            @click="sendMessage"
          >
            <Send01Icon class="w-4 h-4" />
          </UIButton>
        </div>
        <p class="text-xs text-gray-400 mt-1.5 text-center">{{ t('ai.disclaimer') }}</p>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-right-enter-active,
.slide-right-leave-active {
  transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}
.slide-right-enter-from,
.slide-right-leave-to {
  transform: translateX(100%);
}
</style>
