<script setup lang="ts">
// External Imports
import { useVueI18n } from '@/plugin/vue-i18n'
import { XCloseIcon, Mail01Icon } from '@gohighlevel/ghl-icons/24/outline'
import { UIButton, UIModal } from '@gohighlevel/ghl-ui'
import { ref } from 'vue'

// Type Definitions
type ReportFrequency = 'once' | 'daily' | 'weekly' | 'monthly'

interface Props {
  show: boolean
  context?: 'funnel' | 'analytics'
}

// Props & Emits
const props = withDefaults(defineProps<Props>(), { context: 'funnel' })
const emit = defineEmits<{
  (e: 'update:show', value: boolean): void
  (e: 'scheduled', payload: { email: string; frequency: ReportFrequency }): void
}>()

// State
const t = useVueI18n()
const email = ref('')
const frequency = ref<ReportFrequency>('once')
const submitting = ref(false)
const submitted = ref(false)
const emailError = ref('')

const FREQUENCY_OPTIONS: { value: ReportFrequency; label: string }[] = [
  { value: 'once', label: 'Send once now' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
]

// Methods
const validateEmail = (val: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)

const handleSubmit = async () => {
  emailError.value = ''
  if (!email.value.trim()) {
    emailError.value = t('emailReport.errorRequired')
    return
  }
  if (!validateEmail(email.value)) {
    emailError.value = t('emailReport.errorInvalid')
    return
  }

  submitting.value = true
  await new Promise(resolve => setTimeout(resolve, 800)) // mock delay
  submitting.value = false
  submitted.value = true
  emit('scheduled', { email: email.value, frequency: frequency.value })

  setTimeout(() => {
    handleClose()
  }, 1800)
}

const handleClose = () => {
  submitted.value = false
  email.value = ''
  frequency.value = 'once'
  emailError.value = ''
  emit('update:show', false)
}
</script>

<template>
  <UIModal
    :show="props.show"
    :title="t('emailReport.title')"
    :width="460"
    @update:show="handleClose"
  >
    <template #header>
      <div class="flex items-center gap-2">
        <Mail01Icon class="w-5 h-5 text-blue-600" />
        <span class="font-semibold text-gray-900 text-base">{{ t('emailReport.title') }}</span>
      </div>
    </template>

    <div v-if="!submitted" class="flex flex-col gap-4 py-1">
      <!-- Email field -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">
          {{ t('emailReport.emailLabel') }}
        </label>
        <input
          v-model="email"
          type="email"
          :placeholder="t('emailReport.emailPlaceholder')"
          class="w-full border rounded-lg px-3 py-2 text-sm outline-none transition-colors"
          :class="emailError ? 'border-red-400 focus:border-red-400' : 'border-gray-300 focus:border-blue-500'"
        />
        <p v-if="emailError" class="text-xs text-red-500 mt-1">{{ emailError }}</p>
      </div>

      <!-- Frequency -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">
          {{ t('emailReport.frequencyLabel') }}
        </label>
        <div class="flex gap-2 flex-wrap">
          <button
            v-for="opt in FREQUENCY_OPTIONS"
            :key="opt.value"
            :class="[
              'px-3 py-1.5 rounded-lg text-sm border transition-colors',
              frequency === opt.value
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-gray-600 border-gray-300 hover:border-gray-400',
            ]"
            @click="frequency = opt.value"
          >
            {{ opt.label }}
          </button>
        </div>
        <p
          v-if="frequency !== 'once'"
          class="text-xs text-gray-500 mt-2"
        >
          {{ t('emailReport.scheduleHint', { frequency: frequency }) }}
        </p>
      </div>

      <!-- Report includes -->
      <div class="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3">
        <p class="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">
          {{ t('emailReport.includesLabel') }}
        </p>
        <ul class="text-sm text-gray-600 space-y-1">
          <li class="flex items-center gap-2">
            <span class="text-green-500">✓</span> {{ t('emailReport.includesKPI') }}
          </li>
          <li class="flex items-center gap-2">
            <span class="text-green-500">✓</span> {{ t('emailReport.includesStepPerf') }}
          </li>
          <li class="flex items-center gap-2">
            <span class="text-green-500">✓</span> {{ t('emailReport.includesTraffic') }}
          </li>
        </ul>
      </div>
    </div>

    <!-- Success state -->
    <div v-else class="flex flex-col items-center gap-3 py-6">
      <div class="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
        <span class="text-green-600 text-xl">✓</span>
      </div>
      <p class="font-semibold text-gray-900">{{ t('emailReport.successTitle') }}</p>
      <p class="text-sm text-gray-500 text-center">{{ t('emailReport.successMessage', { email: email }) }}</p>
    </div>

    <template #footer>
      <div v-if="!submitted" class="flex justify-end gap-2">
        <UIButton id="email-report-cancel" type="default" @click="handleClose">
          {{ t('common.cancel') }}
        </UIButton>
        <UIButton
          id="email-report-submit"
          type="primary"
          :loading="submitting"
          @click="handleSubmit"
        >
          {{ frequency === 'once' ? t('emailReport.sendNow') : t('emailReport.scheduleReport') }}
        </UIButton>
      </div>
    </template>
  </UIModal>
</template>
