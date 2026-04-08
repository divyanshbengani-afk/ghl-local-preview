<script setup lang="ts">
import { useVueI18n } from '@/plugin/vue-i18n'
import {
  Building02Icon,
  CheckCircleIcon,
  CreditCard02Icon,
  Cube01Icon,
  Globe02Icon,
  PackageCheckIcon,
  Truck02Icon,
} from '@gohighlevel/ghl-icons/24/outline'
import {
  UIButton,
  UIDrawer,
  UIDrawerContent,
  UIProgress,
  UITag,
  UITextSmRegular,
  UITextXsRegular,
} from '@gohighlevel/ghl-ui'
import { unwrapValue } from '@platform-ui/vue-compat-utils'
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import CompletedVideo from '../../assets/gif/completed.webm'
import StoresOnboardingStepsImage from '../../assets/img/store/onboarding-steps-header-icon.png'
interface OnboardingStep {
  id: string
  title: string
  description: string
  icon: any
  completed: boolean
  buttonText?: string
}

const t = useVueI18n()
const router = useRouter()
const props = defineProps<{
  isOpen: boolean
  stores: any[]
  storeSetupData: any
}>()

const emit = defineEmits<{
  (e: 'showSteps', value: boolean): void
  (e: 'showCreateStoreModal'): void
  (e: 'onBoardingProgress', value: object): void
}>()

const locationId = ref(unwrapValue(router?.currentRoute)?.params?.location_id)

const steps = computed<OnboardingStep[]>(() => [
  {
    id: 'create-store',
    title: t('storesOnboarding.steps.createStore.title'),
    description: t('storesOnboarding.steps.createStore.description'),
    icon: Building02Icon,
    completed: props.storeSetupData?.stores,
    buttonText: t('storesOnboarding.steps.createStore.buttonText'),
  },
  {
    id: 'add-domain',
    title: t('storesOnboarding.steps.addDomain.title'),
    description: t('storesOnboarding.steps.addDomain.description'),
    icon: Globe02Icon,
    completed: props.storeSetupData?.connectedDomains,
    buttonText: t('storesOnboarding.steps.addDomain.buttonText'),
  },
  {
    id: 'add-products',
    title: t('storesOnboarding.steps.addProducts.title'),
    description: t('storesOnboarding.steps.addProducts.description'),
    icon: Cube01Icon,
    completed: props.storeSetupData?.products,
    buttonText: t('storesOnboarding.steps.addProducts.buttonText'),
  },
  {
    id: 'setup-payment',
    title: t('storesOnboarding.steps.setupPayment.title'),
    description: t('storesOnboarding.steps.setupPayment.description'),
    icon: CreditCard02Icon,
    completed: props.storeSetupData?.paymentProviders,
    buttonText: t('storesOnboarding.steps.setupPayment.buttonText'),
  },
  {
    id: 'setup-shipping',
    title: t('storesOnboarding.steps.setupShipping.title'),
    description: t('storesOnboarding.steps.setupShipping.description'),
    icon: Truck02Icon,
    completed: props.storeSetupData?.shipping,
    buttonText: t('storesOnboarding.steps.setupShipping.buttonText'),
  },
  {
    id: 'test-order',
    title: t('storesOnboarding.steps.testOrder.title'),
    description: t('storesOnboarding.steps.testOrder.description'),
    icon: PackageCheckIcon,
    completed: props.storeSetupData?.orders,
  },
])

const stepsCompleted = computed(() => {
  return steps.value.filter(step => step.completed).length
})

const progress = computed(() => {
  return Math.round((stepsCompleted.value / steps.value.length) * 100)
})

// Watch for changes in completed steps and emit progress
watch([stepsCompleted, () => steps.value.length], () => {
  const progressValue = Math.round(
    (stepsCompleted.value / steps.value.length) * 100
  )
  emit('onBoardingProgress', {
    progress: progressValue,
    stepsCount: steps.value.length,
    stepsCompleted: stepsCompleted.value,
  })
})

// Emit initial progress on mount
onMounted(() => {
  const initialProgress = Math.round(
    (stepsCompleted.value / steps.value.length) * 100
  )
  emit('onBoardingProgress', {
    progress: initialProgress,
    stepsCount: steps.value.length,
    stepsCompleted: stepsCompleted.value,
  })
})

const closeDrawer = () => {
  emit('showSteps', false)
}

const handleStepClick = (step: OnboardingStep) => {
  switch (step.id) {
    case 'create-store':
      emit('showSteps', false)
      if (!step.completed) {
        emit('showCreateStoreModal')
      }
      break
    case 'add-domain':
      {
        // eslint-disable-next-line vue/no-mutating-props
        const firstStoreCreated = props.stores.sort(
          (a, b) => Date.parse(a.dateAdded) - Date.parse(b.dateAdded)
        )[0] // Get the first store created
        router.push({
          id: 'settings',
          name: 'store-settings-v2',
          params: {
            funnel_id: firstStoreCreated._id,
            location_id: locationId.value,
          },
        })
      }
      break
    case 'add-products':
      router.push({
        name: 'payments-products-v2',
      })
      break
    case 'setup-payment':
      router.push({
        name: 'payment-integrations-v2',
        params: {
          location_id: locationId.value,
        },
      })
      break
    case 'setup-shipping':
      router.push({
        name: 'payment-settings-shipping',
        params: {
          location_id: locationId.value,
        },
      })
      break
    case 'test-order':
      emit('showSteps', false)
      break
    default:
      break
  }
}
</script>

<template>
  <UIDrawer
    id="stores-onboarding-drawer"
    :show="isOpen"
    :autoFocus="false"
    @update:show="closeDrawer"
    :width="400"
  >
    <UIDrawerContent
      id="stores-onboarding-content"
      :title="t('storesOnboarding.drawerTitle')"
      :closable="true"
      :positiveText="t('storesOnboarding.closeGuide')"
      @positiveClick="closeDrawer"
      @close="closeDrawer"
    >
      <div>
        <div class="flex justify-between items-center mb-3 mr-2">
          <img
            :src="StoresOnboardingStepsImage"
            :alt="t('storesOnboarding.stepsIllustrationAlt')"
          />
          <UITextSmRegular class="text-base font-medium text-gray-900">
            {{ t('storesOnboarding.subtitle') }}
          </UITextSmRegular>
        </div>
        <div class="mt-2 mb-4 w-3/5">
          <UIProgress
            v-if="stepsCompleted !== steps.length"
            :percentage="progress"
            :indicatorPlacement="'outside'"
            :status="undefined"
            :showIndicator="false"
            :height="8"
          />
          <span
            v-if="stepsCompleted !== steps.length"
            class="text-sm text-gray-600"
          >
            {{
              t('storesOnboarding.tasksComplete', {
                completed: stepsCompleted,
                total: steps.length,
              })
            }}
          </span>
          <div v-else class="flex items-center">
            <video
              :src="CompletedVideo"
              :aria-label="t('storesOnboarding.completedVideoAlt')"
              class="h-10 w-10 mr-2"
              autoplay
              muted
              playsinline
              :loop="false"
              style="background: transparent"
            />
            <span class="text-sm text-gray-600">{{
              t('storesOnboarding.allSetMessage')
            }}</span>
          </div>
        </div>

        <UITextSmRegular class="text-gray-500 mb-3">
          {{ t('storesOnboarding.tasksLabel') }}
          <UITag
            type="default"
            :closable="false"
            size="small"
            :round="false"
            :bordered="true"
          >
            6
          </UITag>
        </UITextSmRegular>
        <div class="space-y-6">
          <div v-for="step in steps" :key="step.id" class="flex gap-4">
            <div class="flex-shrink-0 mt-1">
              <component :is="step.icon" class="h-5 w-5" />
            </div>
            <div class="flex-1">
              <UITextSmRegular
                class="font-semibold"
                :class="[
                  step.completed
                    ? 'text-gray-700 pointer-events-none'
                    : 'text-blue-700 cursor-pointer',
                ]"
                @click="() => handleStepClick(step)"
              >
                {{ step.title }}
              </UITextSmRegular>
              <!-- eslint-disable-next-line vue/no-v-text-v-html-on-component -->
              <UITextXsRegular class="text-gray-500" v-html="step.description">
              </UITextXsRegular>
              <UIButton
                v-if="step.completed && step.id !== 'test-order'"
                id="stores-onboarding-close-btn"
                type="default"
                class="mt-2"
                @click="handleStepClick(step)"
              >
                {{ step.buttonText }}
              </UIButton>
            </div>
            <CheckCircleIcon
              v-if="step.completed"
              class="h-5 w-5 text-green-500"
            />
          </div>
        </div>
      </div>
    </UIDrawerContent>
  </UIDrawer>
</template>

<style>
/* Target the specific drawer instance */
#stores-onboarding-drawer {
  .n-drawer-content {
    .n-drawer-header {
      padding: 10px 12px;
      font-size: 16px;
      align-items: center !important;

      .n-drawer-header__main {
        .hl-drawer-header-container {
          .hl-drawer-title {
            font-size: 16px;
          }
        }
      }
    }

    .n-drawer-footer {
      padding: 12px;
    }

    .n-drawer-body-content-wrapper {
      padding: 12px 18px 7px 18px;
    }
    .n-tag__border {
      border: 1px solid transparent;
    }
    .n-button {
      height: 32px;
    }
  }
}
</style>
