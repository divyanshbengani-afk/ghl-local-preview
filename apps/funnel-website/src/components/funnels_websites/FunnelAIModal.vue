<!-- eslint-disable @typescript-eslint/ban-ts-comment -->
<script name="funnelAIModal" setup lang="ts">
import { useBusinessNiche } from '@/composition/useBusinessNiche'
import { useFunnelPagesHelper } from '@/composition/useFunnelPagesHelper'
import { FUNNEL_AI_LOADING_STATUSES } from '@/helper/const'
import { useVueI18n } from '@/plugin/vue-i18n'
import { FunnelAIServices } from '@/service/FunnelAIService'
import { ResellingService } from '@/service/ResellingService'
import { FUNNEL_TYPE } from '@/types'
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  FaceSadIcon,
  PlusCircleIcon,
  Star06Icon,
  XCloseIcon,
} from '@gohighlevel/ghl-icons/24/outline'
import {
  UIAlert,
  UIButton,
  UIForm,
  UIFormItem,
  UIInput,
  UIModal,
  UIModalContent,
  UIModalHeader,
  UIProgress,
  UISelect,
  UITextMdMedium,
  UITextSmRegular,
} from '@gohighlevel/ghl-ui'
import { FormInst, FormRules } from 'naive-ui/es/form'
import { computed, inject, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

interface FunnelAIForm {
  businessName: string
  industry: string
  usecase: string
  tone: string
}

const props = defineProps<{
  showModal: boolean
  type: FUNNEL_TYPE
}>()

const emit = defineEmits<{
  (e: 'update:showModal', payload: boolean): void
  (e: 'generate', payload: { businessName: string; industry: string }): void
}>()

const t = useVueI18n()
const businessNiche = useBusinessNiche()

const formRef = ref<{ getForm: () => FormInst } | null>()
const currentSlide = ref(0)

const useCaseOptions = [
  { label: t('ai.generateMoreLeads'), value: 'generateMoreLeads' },
  { label: t('ai.getMoreAppointments'), value: 'getMoreAppointments' },
  { label: t('ai.showcaseProducts'), value: 'showcaseProducts' },
  { label: t('ai.sellProducts'), value: 'sellProductsOrServices' },
]

const toneOptions = [
  { label: t('ai.friendly'), value: 'friendly' },
  { label: t('ai.professional'), value: 'professional' },
  { label: t('ai.inspirational'), value: 'inspirational' },
  { label: t('ai.conversational'), value: 'conversational' },
  { label: t('ai.humorous'), value: 'humorous' },
  { label: t('ai.sarcastic'), value: 'sarcastic' },
  { label: t('ai.persuasive'), value: 'persuasive' },
]
const generating = ref(false)
const percentage = ref(0)
const status = ref('')
const trackerStatus = ref('')
const store = inject<any>('store')
const route = useRoute()
const trackerId = ref('')
const generatedCount = ref(0)
const isAIEmployeeActive = ref(false)
const isSOAEnabled = ref(false)
const TRIAL = 5
const price = ref(0)
const parentId = route?.query?.folder ?? undefined

const { navigateToBuilderPage } = useFunnelPagesHelper()

const rules: FormRules = {
  businessName: {
    validator(_, value) {
      if (!value.trim()) return new Error(t('common.businessNameRequired'))
      return true
    },
    required: true,
    trigger: ['input', 'blur'],
  },
  industry: {
    validator(_, value) {
      if (!value.trim()) return new Error(t('common.selectIndustry'))
      return true
    },
    required: true,
    trigger: ['change'],
  },
  usecase: {
    required: true,
    validator(_, value) {
      if (!value.trim()) return new Error(t('common.selectUseCase'))
      return true
    },
    trigger: ['change'],
  },
  tone: {
    validator(_, value) {
      if (!value.trim()) return new Error(t('common.selectTone'))
      return true
    },
    required: true,
    trigger: ['change'],
  },
}

const formValue = ref<FunnelAIForm>({
  businessName: '',
  industry: store?.state?.locations?.currentLocation?.niche_option?.niche || '',
  usecase: 'generateMoreLeads',
  tone: 'friendly',
})

const reset = () => {
  formValue.value = {
    businessName: '',
    industry:
      store?.state?.locations?.currentLocation?.niche_option?.niche || '',
    usecase: 'generateMoreLeads',
    tone: 'friendly',
  }
  currentSlide.value = 0
  generating.value = false
  percentage.value = 0
  status.value = ''
  trackerStatus.value = ''
  trackerId.value = ''
  error.value = false
}

const hideModal = () => {
  reset()
  emit('update:showModal', false)
}

watch(
  () => props.showModal,
  async (value: boolean) => {
    if (value && !isAIEmployeeActive.value) {
      const {
        data: { count },
      } = await FunnelAIServices.getCountByStatus({
        locationId: store?.state?.locations?.currentLocation?.id,
        status: 'completed',
      })
      generatedCount.value = count
    }
  }
)

const error = ref(false)

const generateFunnel = async () => {
  generating.value = true
  status.value = t('ai.setup')

  try {
    const trackerResponse = await FunnelAIServices.generate({
      locationId: store?.state?.locations?.currentLocation?.id,
      name: formValue.value.businessName,
      niche: formValue.value.industry,
      usecase: formValue.value.usecase,
      tone: formValue.value.tone,
      type: props.type,
      parentId,
    })

    trackerId.value = trackerResponse?.data?.tracker?._id
    const interval = setInterval(async () => {
      const {
        data: { tracker },
      } = await FunnelAIServices.track(trackerId.value, {
        locationId: store?.state?.locations?.currentLocation?.id,
      })
      trackerStatus.value = tracker?.status

      if (trackerStatus.value === 'completed') {
        clearInterval(interval)
        status.value = t('ai.openingBuilder')
        navigateToBuilderPage(tracker.pageId)

        setTimeout(() => {
          hideModal()
        }, 5000)
      } else if (trackerStatus.value === 'error') {
        clearInterval(interval)
        status.value = t('ai.error')
        error.value = true
      } else {
        percentage.value = tracker?.percentage
        status.value = tracker?.message ?? t('ai.funnelGenerationStarted')
      }
    }, 2000)
  } catch (error) {
    status.value = t('ai.error')
    error.value = true
  }
}

const previous = () => {
  switch (currentSlide.value) {
    case 1:
      currentSlide.value = 0
      break
    default:
      break
  }
}

const next = async () => {
  switch (currentSlide.value) {
    case 0: {
      try {
        await formRef.value?.getForm()?.validate()
        currentSlide.value = 1
      } catch (e) {
        console.error(e)
      }
      break
    }
    case 1:
      generateFunnel()
      break
    default:
      break
  }
}

const progressIcon = computed(() => {
  if (
    (percentage.value >= 0 && percentage.value < 30) ||
    percentage.value > 70
  ) {
    return FUNNEL_AI_LOADING_STATUSES.PAGE
  }
  if (percentage.value === 30) return FUNNEL_AI_LOADING_STATUSES.ELEMENTS
  if (percentage.value === 50) return FUNNEL_AI_LOADING_STATUSES.COLORS
  if (percentage.value === 70) return FUNNEL_AI_LOADING_STATUSES.IMAGES
  return FUNNEL_AI_LOADING_STATUSES.PAGE
})

onMounted(async () => {
  try {
    const { data } = await ResellingService.getLocationSubscription(
      store?.state?.locations?.currentLocation?.id
    )

    const checkSubscriptionActive = data?.find(
      subscription =>
        subscription?.productCode === 'AI_EMPLOYEE' &&
        subscription?.paymentStatus === 'COMPLETE'
    )
    isAIEmployeeActive.value = !!checkSubscriptionActive
  } catch (error) {
    console.error(error)
    isAIEmployeeActive.value = false
  }

  if (!isAIEmployeeActive.value) {
    const billingConfigResponse =
      await FunnelAIServices.checkForResellingBillingPlan(
        store?.state?.locations?.currentLocation?.id,
        'LOCATION',
        store?.state?.company?.company?.id
      )

    const billingConfig = billingConfigResponse?.data?.data?.[0]?.config || {}
    const basePrice = billingConfig.basePrice
    const markup = billingConfig.markup
    price.value = Number((basePrice * (1 + markup / 100)).toFixed(2))
  }
  isSOAEnabled.value = store?.getters?.['aiLocationPlan/getSOAOptIn'] ?? false
})
</script>

<template>
  <UIModal :show="showModal" id="modal">
    <template #header>
      <UIModalHeader
        v-if="!generating && currentSlide === 0"
        type="primary"
        :title="t('common.industryDetails')"
        :icon="PlusCircleIcon"
        @close="hideModal"
        id="modal-header"
      >
      </UIModalHeader>
      <UIModalHeader
        v-else-if="!generating && currentSlide === 1"
        type="primary"
        :title="t('common.designPreferences')"
        :icon="PlusCircleIcon"
        @close="hideModal"
        id="modal-header"
      >
      </UIModalHeader>
      <div class="flex justify-between" v-else>
        <UITextMdMedium>{{ t('ai.generating') }}</UITextMdMedium>
        <XCloseIcon class="w-5 h-5" @click="hideModal"></XCloseIcon>
      </div>
    </template>
    <!--  content goes here  -->
    <UIModalContent v-if="!generating">
      <UIForm
        :model="formValue"
        :rules="rules"
        ref="formRef"
        id="modal-form"
        class="mb-2"
      >
        <div v-show="currentSlide === 0">
          <UIFormItem :label="t('common.businessName')" path="businessName">
            <UIInput
              v-model="formValue.businessName"
              :placeholder="t('ai.businessNamePlaceholder')"
              id="business-name"
            />
          </UIFormItem>
          <UIFormItem :label="t('common.industry')" path="industry">
            <UISelect
              v-model:value="formValue.industry"
              :options="businessNiche"
              :filterable="true"
              id="industry"
            />
          </UIFormItem>
        </div>
        <div v-show="currentSlide === 1" class="mb-2">
          <div class="flex items-center limited-height">
            <UITextSmRegular>{{
              t('ai.phrase1', {
                type:
                  type === 'funnel' ? t('common.funnel') : t('common.website'),
              })
            }}</UITextSmRegular>
            <UIFormItem class="ml-2">
              <UISelect
                size="small"
                v-model:value="formValue.industry"
                :options="BUSINESS_NICHE_OPTIONS"
                id="industry"
                :disabled="true"
                class="w-[150px]"
              />
            </UIFormItem>
          </div>
          <div class="flex items-center limited-height">
            <UITextSmRegular>{{ t('ai.phrase2') }}</UITextSmRegular>
            <UIFormItem path="usecase" class="ml-2">
              <UISelect
                v-model:value="formValue.usecase"
                :options="useCaseOptions"
                size="small"
                id="usecase"
                class="w-[210px]"
            /></UIFormItem>
          </div>
          <div class="flex items-center limited-height">
            <UITextSmRegular>{{ t('ai.phrase3') }}</UITextSmRegular>
            <UIFormItem path="tone" class="ml-2">
              <UISelect
                v-model:value="formValue.tone"
                :options="toneOptions"
                size="small"
                id="tone"
                class="w-[150px]"
            /></UIFormItem>
          </div>
        </div>
        <UIAlert
          id="funnel-ai-generated-count"
          type="info"
          v-if="!isAIEmployeeActive && !isSOAEnabled"
        >
          <template #content>
            <UITextSmRegular>
              {{
                t('ai.generatedCount', {
                  count: generatedCount < 5 ? 5 - generatedCount : 0,
                  trial: TRIAL,
                  amount: price || 0,
                })
              }}
            </UITextSmRegular>
          </template>
        </UIAlert>
      </UIForm>
    </UIModalContent>
    <UIModalContent v-else>
      <div v-if="!error" class="flex items-center">
        <img
          :src="progressIcon"
          :alt="t('ai.generatingPageAlt')"
          width="100px"
        />
        <div class="w-full m-2">
          <UIProgress
            :percentage="percentage"
            type="line"
            indicatorPlacement="outside"
            :processing="true"
            :circleGap="1"
            :gapDegree="75"
            :gapOffsetDegree="0"
            :offsetDegree="0"
            :strokeWidth="7"
            unit="%"
          />
          <UITextSmRegular class="mt-2"
            >{{ t(`${status}`) }}...</UITextSmRegular
          >
        </div>
      </div>
      <div v-else class="flex items-center">
        <FaceSadIcon class="w-10 h-10 text-danger"></FaceSadIcon>
        <UITextSmRegular class="m-2">{{ t(`${status}`) }}...</UITextSmRegular>
      </div>
    </UIModalContent>
    <template #footer>
      <div class="flex items-center justify-end pt-3" v-if="!generating">
        <UIButton
          id="previous-button"
          @click="previous()"
          type="default"
          :disabled="currentSlide === 0"
        >
          <ArrowLeftIcon class="w-4 h-4 mr-2 text-dark"></ArrowLeftIcon>
          {{ t('common.previous') }}
        </UIButton>
        <UIButton id="next-button" type="primary" class="ml-2" @click="next()">
          <span v-if="currentSlide === 0" class="flex items-center">
            {{ t('common.next') }}
            <ArrowRightIcon class="w-4 h-4 ml-2 text-white"></ArrowRightIcon>
          </span>
          <span v-else class="flex items-center">
            {{ t('common.generate') }}
            <Star06Icon class="w-4 h-4 ml-2 text-white"></Star06Icon>
          </span>
        </UIButton>
      </div>
    </template>
  </UIModal>
</template>

<style scoped>
.limited-height {
  height: 35px;
}
</style>
