<script setup lang="ts">
import { useVueI18n } from '@/plugin/vue-i18n'
import { CustomAutomationIcon } from '@gohighlevel/ghl-icons/24/custom'
import {
  Building02Icon,
  CreditCardShieldIcon,
  Lightning01Icon,
  Truck02Icon,
} from '@gohighlevel/ghl-icons/24/outline'
import {
  UIButton,
  UIModal,
  UIModalContent,
  UITextLgMedium,
  UITextMdNormal,
  UITextSmRegular,
} from '@gohighlevel/ghl-ui'

const t = useVueI18n()

defineProps<{
  showModal: boolean
}>()

const emit = defineEmits<{
  (e: 'update:showModal', value: boolean): void
  (e: 'showSteps', value: boolean): void
}>()

const hideModal = () => {
  emit('update:showModal', false)
}

const handleStartOnboarding = () => {
  emit('showSteps', true)
  hideModal()
}
</script>

<template>
  <UIModal
    :show="showModal"
    :width="600"
    @close="hideModal"
    className="stores-onboarding-modal-content"
  >
    <UIModalContent class="p-0">
      <!-- Welcome Section -->
      <div class="mb-1">
        <div class="text-3xl font-semibold text-gray-900 mb-2">
          {{ t('storesOnboarding.welcomeModal.title') }}
        </div>
        <UITextSmRegular class="text-gray-700 mb-2">
          {{ t('storesOnboarding.welcomeModal.subtitle') }}
        </UITextSmRegular>
      </div>

      <!-- Overview Section -->
      <div class="space-y-4 mb-6">
        <UITextLgMedium class="text-gray-900 font-semibold">{{
          t('storesOnboarding.welcomeModal.overview.title')
        }}</UITextLgMedium>

        <div class="flex items-start gap-3">
          <Lightning01Icon class="w-8 h-8" />
          <div>
            <UITextMdNormal class="text-gray-900"
              >{{
                t('storesOnboarding.welcomeModal.overview.quickSetup.title')
              }}
              <span class="text-gray-600">{{
                t(
                  'storesOnboarding.welcomeModal.overview.quickSetup.description'
                )
              }}</span>
            </UITextMdNormal>
          </div>
        </div>

        <div class="flex items-start gap-2">
          <CreditCardShieldIcon class="w-8 h-8" />
          <div>
            <UITextMdNormal class="text-gray-900"
              >{{
                t('storesOnboarding.welcomeModal.overview.securePayments.title')
              }}
              <span class="text-gray-600">
                {{
                  t(
                    'storesOnboarding.welcomeModal.overview.securePayments.description'
                  )
                }}</span
              >
            </UITextMdNormal>
          </div>
        </div>

        <div class="flex items-start gap-2">
          <Truck02Icon class="w-8 h-8" />
          <div>
            <UITextMdNormal class="text-gray-900"
              >{{ t('storesOnboarding.welcomeModal.overview.shipping.title') }}
              <span class="text-gray-600">
                {{
                  t(
                    'storesOnboarding.welcomeModal.overview.shipping.description'
                  )
                }}</span
              >
            </UITextMdNormal>
          </div>
        </div>

        <div class="flex items-start gap-2">
          <CustomAutomationIcon class="w-8 h-8" />
          <div>
            <UITextMdNormal class="text-gray-900"
              >{{
                t('storesOnboarding.welcomeModal.overview.automations.title')
              }}
              <span class="text-gray-600">
                {{
                  t(
                    'storesOnboarding.welcomeModal.overview.automations.description'
                  )
                }}</span
              >
            </UITextMdNormal>
          </div>
        </div>
      </div>

      <!-- Start Button -->
      <UIButton
        id="start-onboarding-button"
        type="primary"
        size="medium"
        class="w-full"
        @click="handleStartOnboarding"
      >
        <Building02Icon class="w-7 h-7 mr-2" />
        {{ t('storesOnboarding.welcomeModal.startButton') }}
      </UIButton>
    </UIModalContent>
  </UIModal>
</template>

<style>
.hl-modal {
  .n-card__content {
    padding-top: 0px !important;
  }
}
.stores-onboarding-modal-content .n-card {
  padding-top: 0px !important;
}
#start-onboarding-button .n-button__content {
  font-weight: 600;
}
</style>
