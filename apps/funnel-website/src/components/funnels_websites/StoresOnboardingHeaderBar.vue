<script setup lang="ts">
import { useVueI18n } from '@/plugin/vue-i18n'
import {
  ArrowRightIcon,
  Building02Icon,
  PhoneCall01Icon,
  XIcon,
} from '@gohighlevel/ghl-icons/24/outline'
import {
  UIButton,
  UICard,
  UIProgress,
  UITextMdNormal,
  UITextSmRegular,
  UITooltip,
} from '@gohighlevel/ghl-ui'

const t = useVueI18n()

defineProps<{
  currentStep?: number
  totalSteps?: number
  onBoardingDetails?: any
  processing: boolean
  isShowBookACallIconButton: boolean
}>()

defineEmits<{
  (e: 'showSteps', value: boolean): void
  (e: 'hideBanner'): void
}>()

const onBookACall = () => {
  window.open('https://speakwith.us/ecommerce-stores', '_blank')
}
</script>

<template>
  <UICard
    id="stores-onboarding-header"
    class="mb-3 border !border-blue-300 !bg-blue-50 !shadow-lg"
  >
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <div class="bg-blue-100 p-2 rounded-full">
          <Building02Icon class="h-6 w-6 text-blue-700" />
        </div>

        <div>
          <UITextMdNormal class="text-blue-700 font-semibold">
            {{ t('storesOnboarding.headerBar.title') }}
          </UITextMdNormal>
          <UITextSmRegular class="text-blue-600">
            {{ t('storesOnboarding.headerBar.subtitle') }}
          </UITextSmRegular>
        </div>
      </div>

      <div class="flex items-center gap-4">
        <div id="stores-onboarding-progress">
          <UIProgress
            :percentage="onBoardingDetails?.progress"
            :height="8"
            class="w-8"
            :indicatorPlacement="'outside'"
            :status="undefined"
            :showIndicator="false"
            :processing="processing"
          />
          <UITextSmRegular class="text-gray-600">
            {{
              `${onBoardingDetails?.stepsCompleted}/${onBoardingDetails?.stepsCount}`
            }}
          </UITextSmRegular>
        </div>

        <div class="flex items-center gap-2">
          <UIButton
            id="build-store-btn"
            type="primary"
            @click="$emit('showSteps', true)"
          >
            {{ t('storesOnboarding.headerBar.completeSetup') }}
            <ArrowRightIcon class="ml-1 h-5 w-5" />
          </UIButton>
          <UITooltip
            v-if="isShowBookACallIconButton"
            trigger="hover"
            placement="top"
            class="w-[320px]"
          >
            <template #trigger>
              <UIButton
                id="book-a-call-btn"
                type="default"
                @click="onBookACall"
              >
                <PhoneCall01Icon class="h-5 w-5" />
              </UIButton>
            </template>
            <UITextSmRegular v-html="t('common.bookACallMainText')" />
          </UITooltip>
          <UIButton
            id="close-build-store-btn"
            class="text-gray-400 hover:text-gray-500"
            :ghost="false"
            :quaternary="true"
            :circle="true"
            :text="false"
            @click="$emit('hideBanner')"
          >
            <XIcon class="h-5 w-5 stroke-blue-700" />
          </UIButton>
        </div>
      </div>
    </div>
  </UICard>
</template>

<style>
#stores-onboarding-header .hl-card-content {
  padding: 14px !important;
}

:deep(.n-card) {
  border-radius: 8px;
  box-shadow: none;
}

:deep(.n-card__content) {
  padding: 16px !important;
}
#stores-onboarding-header .n-progress.n-progress--line {
  width: 210px;
}
</style>
