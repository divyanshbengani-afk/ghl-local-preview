<script setup lang="ts">
import { useEvent } from '@/composition/useEvent'
import { useFunnelHelper } from '@/composition/useFunnelHelper'
import {
  EndType,
  MonthlyOccurenceType,
  useWebinarHelper,
  WebinarCreateFormValue,
  WebinarFrequency,
  Weekdays,
} from '@/composition/useWebinarHelper'
import { isURL, mediaCenterEvents, timezones } from '@/helper/const'
import { useVueI18n } from '@/plugin/vue-i18n'
import { FormServices } from '@/service/FormService'
import { Funnel, FunnelServices, WebinarType } from '@/service/FunnelService'
import { FUNNEL_TYPE } from '@/types/Funnel'
import { ImagePlusIcon } from '@gohighlevel/ghl-icons/24/outline'
import {
  UIButton,
  UICard,
  UICheckbox,
  UICheckboxGroup,
  UIDatepicker,
  UIDivider,
  UIForm,
  UIFormItem,
  UIInput,
  UIInputGroup,
  UIInputNumber,
  UIModal,
  UIModalContent,
  UIModalFooter,
  UIModalHeader,
  UIRadio,
  UIRadioGroup,
  UISelect,
  UIStep,
  UISteps,
  UISwitch,
  UITextMdMedium,
  UITextSmMedium,
  UITextSmRegular,
  UITextXsMedium,
  UITextXsRegular,
  UITimePicker,
} from '@gohighlevel/ghl-ui'
import { debounce, sortBy } from 'lodash'
import moment from 'moment-timezone'
import { FormInst, FormRules } from 'naive-ui/es/form'
import { computed, inject, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import template2Screenshot from '../../assets/img/webinar/template_2_screenshot.png'
import template3Screenshot from '../../assets/img/webinar/template_3_screenshot.png'
import template4Screenshot from '../../assets/img/webinar/template_4_screenshot.png'
import webinarDemandImg from '../../assets/img/webinar/webinar_demand.png'
import webinarLiveImg from '../../assets/img/webinar/webinar_live.png'

interface FormOption {
  value: string
  label: string
  disabled?: boolean
}

interface WebinarCard {
  type: WebinarType
  title: string
  description: string
  imageSrc: string
  bgColor: string
}

interface Template {
  templateName: string
  imgUrl: string
  value: number
}

// Props & Emits
const props = defineProps<{
  showModal: boolean
  type: FUNNEL_TYPE
}>()

const emit = defineEmits<{
  (e: 'update:showModal', payload: boolean): void
  (e: 'success'): void
}>()

// State
const formValue = ref<WebinarCreateFormValue>({
  name: '',
  formId: '',
  formName: '',
  videoUrl: '',
  videoName: '',
  videoId: '',
  templateName: 1,
  timezone: 'America/New_York',
  endDate: '',
  endTime: '',
  webinarEndTime: '',
  recurring: false,
  recurringSettings: {
    frequency: WebinarFrequency.DAILY,
    repeat: 1,
    endDate: undefined,
    occurrences: 7,
    endType: EndType.AFTER,
    weeklyDays: [Weekdays.MONDAY],
    monthlyOccurenceType: MonthlyOccurenceType.DAY,
    monthlyDays: [1],
    monthlyOccurenceWeeks: [1],
    monthlyOccurenceWeekDays: [Weekdays.MONDAY],
  },
})

// Injections
const emitter = inject<any>('emitter')
const route = useRoute()
const store = inject<any>('store')
const t = useVueI18n()
const { sendNotification, delay } = useEvent()
const { navigateToDetailsPage } = useFunnelHelper(props.type)
const {
  dateValue,
  endDateValue,
  endTimeValue,
  webinarEndTimeValue,
  maxEndDateValue,
  recurringFrequencyOptions,
  monthlyOccurenceOptions,
  weekdayOptions,
  monthlyOccurenceWeekOptions,
  repeatOptions,
  monthlyOccurenceWeekDayValue,
  monthlyOccurenceWeekValue,
  monthlyOccurenceDayValue,
  getRepeatText,
  getMaxEndDate,
  getRecurringText,
  getSanitizedCreateWebinarProperties,
  getTimezoneFormattedDate,
  isPastDate,
  isEndDateDisabled,
  isRecurringOccurrencesZero,
} = useWebinarHelper(formValue)

// Constants
const webinarCards: WebinarCard[] = [
  {
    type: 'demand',
    title: t('webinar.onDemandWebinar'),
    description: t('webinar.onDemandWebinarDesc'),
    imageSrc: webinarDemandImg,
    bgColor: '#FFFCF5',
  },
  {
    type: 'live',
    title: t('webinar.liveWebinar'),
    description: t('webinar.liveWebinarDesc'),
    imageSrc: webinarLiveImg,
    bgColor: '#FEFAFF',
  },
]

const templateList: Template[] = [
  {
    templateName: 'Blank',
    imgUrl:
      'https://storage.googleapis.com/highlevel-backend.appspot.com/location/EjaaqPPprAKDe28xjmfB/funnels/snapshots/olj2qKYADwFwGns7uG6S.jpeg',
    value: 1,
  },
  {
    templateName: 'DIY Home Renovation',
    imgUrl: template2Screenshot,
    value: 2,
  },
  {
    templateName: 'Financial Planning',
    imgUrl: template3Screenshot,
    value: 3,
  },
  {
    templateName: 'E-Commerce Marketing',
    imgUrl: template4Screenshot,
    value: 4,
  },
]

const formRef = ref<{ getForm: () => FormInst } | null>()
const selectedCard = ref<WebinarType>(webinarCards[0]?.type || 'demand')
const selectedCardLabel = ref(webinarCards[0]?.title || '')
const formsList = ref<FormOption[]>([])
const formsCount = ref(0)
const isFormsLoading = ref(false)
const isCreatingLoader = ref(false)
const currentStep = ref(1)
const parentId = route?.query?.folder ?? undefined
const recurringText = ref('')

// Pagination
let offset = 0
const limit = 20

const getDefaultFormValue = (): WebinarCreateFormValue => ({
  name: '',
  formId: '',
  formName: '',
  videoUrl: '',
  videoName: '',
  videoId: '',
  templateName: 1,
  timezone: 'America/New_York',
  endDate: '',
  endTime: '',
  webinarEndTime: '',
  recurring: false,
  recurringSettings: {
    frequency: WebinarFrequency.DAILY,
    repeat: 1,
    endDate: undefined,
    occurrences: 7,
    endType: EndType.AFTER,
    weeklyDays: [Weekdays.MONDAY],
    monthlyOccurenceType: MonthlyOccurenceType.DAY,
    monthlyDays: [1],
    monthlyOccurenceWeeks: [1],
    monthlyOccurenceWeekDays: [Weekdays.MONDAY],
  },
})

// Computed
const isLiveWebinar = computed(() => selectedCard.value === 'live')

const isRecurringEnabled = computed(() => {
  return (
    store?.getters?.['featureFlags/getForLocation']?.(
      'funnels.recurringWebinar'
    ) ?? false
  )
})

const getTitle = computed(() => {
  if (currentStep.value === 1) {
    return t('webinar.createModalTitle')
  } else {
    return t('webinar.webinarCreateStepModalTitle', {
      selectedCardLabel: selectedCardLabel.value,
    })
  }
})

const getDesc = computed(() => {
  if (currentStep.value === 1) {
    return t('webinar.createModalDescription')
  } else {
    return t('webinar.webinarCreateStepModalDescription')
  }
})

const isNextStepDisabled = computed(() => {
  if (currentStep.value === 2) {
    if (!formValue.value.name.trim()) return true
    if (
      isLiveWebinar.value &&
      (!formValue.value.endDate ||
        !formValue.value.endTime ||
        !formValue.value.timezone)
    ) {
      return true
    }

    if (isLiveWebinar.value && formValue.value.recurring) {
      if (
        formValue.value.recurringSettings.frequency ===
        WebinarFrequency.NO_FIXED_TIME
      ) {
        return false
      }

      if (!formValue.value.webinarEndTime) {
        return true
      }

      const endTime = moment(formValue.value.endTime, 'HH:mm')
      const webinarEndTime = moment(formValue.value.webinarEndTime, 'HH:mm')
      if (webinarEndTime.isBefore(endTime) || webinarEndTime.isSame(endTime)) {
        return true
      }

      if (formValue.value.recurringSettings.endType === EndType.BY) {
        if (!formValue.value.recurringSettings.endDate) {
          return true
        }
        const recurringEndDate = moment(
          formValue.value.recurringSettings.endDate,
          'YYYY-MM-DD'
        )
        const endDate = moment(formValue.value.endDate, 'YYYY-MM-DD')
        if (recurringEndDate.isBefore(endDate)) {
          return true
        }

        if (
          maxEndDateValue.value &&
          isEndDateDisabled(recurringEndDate.valueOf())
        ) {
          return true
        }
      }
      if (
        formValue.value.recurringSettings.endType === EndType.AFTER &&
        !formValue.value.recurringSettings.occurrences
      ) {
        return true
      }
    }

    return false
  } else if (currentStep.value === 3) {
    return !formValue.value.formId
  } else if (currentStep.value === 4) {
    if (!formValue.value.videoUrl.trim()) return true
    if (!isURL(formValue.value.videoUrl)) return true
    return false
  } else {
    return false
  }
})

// Form validation rules
const rules: FormRules = {
  name: {
    required: true,
    validator(_, value) {
      if (!value?.trim()) {
        return new Error(t(`webinar.nameValidation`))
      }
      return true
    },
    trigger: ['input', 'blur'],
  },
  formId: {
    required: true,
    validator(_, value) {
      if (!value?.trim()) {
        return new Error(t('webinar.pleaseSelectAForm'))
      }
      return true
    },
    trigger: ['input', 'blur'],
  },
  videoUrl: {
    required: true,
    validator(_, value) {
      if (!value?.trim()) {
        return new Error(
          isLiveWebinar.value
            ? t('webinar.addLinkError')
            : t('webinar.selectVideoError')
        )
      }
      if (isLiveWebinar.value && !isURL(value)) {
        return new Error(t('webinar.validLinkError'))
      }
      return true
    },
    trigger: ['input', 'blur'],
  },
  endDate: {
    required: true,
    validator(_, value) {
      if (isLiveWebinar.value && !value) {
        return new Error(t('webinar.dateRequired'))
      }
      return true
    },
    trigger: ['input', 'blur'],
  },
  endTime: {
    required: true,
    validator(_, value) {
      if (isLiveWebinar.value && !value) {
        return new Error(t('webinar.timeRequired'))
      }
      return true
    },
    trigger: ['input', 'blur'],
  },
  timezone: {
    required: true,
    validator(_, value) {
      if (isLiveWebinar.value && !value) {
        return new Error(t('webinar.timezoneRequired'))
      }
      return true
    },
    trigger: ['input', 'blur'],
  },
  webinarEndTime: {
    required: false,
    validator(_, value) {
      if (
        isLiveWebinar.value &&
        formValue.value.recurring &&
        formValue.value.recurringSettings?.frequency !==
          WebinarFrequency.NO_FIXED_TIME
      ) {
        if (!value?.trim()) {
          return new Error(t(`webinar.timeRequired`))
        }
        if (formValue.value.endTime) {
          const endTime = moment(formValue.value.endTime, 'HH:mm')
          const webinarEndTime = moment(value, 'HH:mm')
          if (
            webinarEndTime.isBefore(endTime) ||
            webinarEndTime.isSame(endTime)
          ) {
            return new Error(t(`webinar.invalidWebinarEndTime`))
          }
        }
      }
      return true
    },
    trigger: ['input', 'blur'],
  },
  recurring: {
    required: false,
  },
  'recurringSettings.endDate': {
    required: false,
    validator(_, value) {
      return new Promise((resolve, reject) => {
        if (
          isLiveWebinar.value &&
          formValue.value.recurring &&
          formValue.value.recurringSettings?.frequency !==
            WebinarFrequency.NO_FIXED_TIME &&
          formValue.value.recurringSettings?.endType === EndType.BY
        ) {
          if (!value?.trim()) {
            reject(new Error(t(`webinar.endDateRequired`)))
          }
          const recurringEndDate = moment(value, 'YYYY-MM-DD')
          if (formValue.value.endDate) {
            const endDate = moment(formValue.value.endDate, 'YYYY-MM-DD')
            if (recurringEndDate.isBefore(endDate)) {
              reject(new Error(t(`webinar.invalidEndDate`)))
            }
          }
          if (
            maxEndDateValue.value &&
            isEndDateDisabled(recurringEndDate.valueOf())
          ) {
            reject(new Error(t(`webinar.invalidEndDate`)))
          }
          return getRecurringText(
            formValue.value.recurringSettings,
            getTimezoneFormattedDate(
              formValue.value.endDate,
              formValue.value.endTime
            ),
            route.params.location_id
          )
            .then(text => {
              if (isRecurringOccurrencesZero(text)) {
                reject(new Error(t(`webinar.occurrencesRequired`)))
              } else {
                resolve()
              }
            })
            .catch(() => {
              resolve()
            })
        }
        resolve()
      })
    },
    trigger: ['input', 'blur'],
  },
  'recurringSettings.occurrences': {
    required: false,
    validator(_, value) {
      if (
        isLiveWebinar.value &&
        formValue.value.recurring &&
        formValue.value.recurringSettings?.frequency !==
          WebinarFrequency.NO_FIXED_TIME &&
        formValue.value.recurringSettings?.endType === EndType.AFTER &&
        !value
      ) {
        return new Error(t(`webinar.occurrencesRequired`))
      }
      return true
    },
    trigger: ['input', 'blur'],
  },
  'recurringSettings.frequency': {
    required: false,
    validator(_, value) {
      if (isLiveWebinar.value && formValue.value.recurring && !value?.trim()) {
        return new Error(t(`webinar.frequencyRequired`))
      }
      return true
    },
    trigger: ['input', 'blur'],
  },
  'recurringSettings.repeat': {
    required: false,
    validator(_, value) {
      if (
        isLiveWebinar.value &&
        formValue.value.recurring &&
        [WebinarFrequency.WEEKLY, WebinarFrequency.MONTHLY].includes(
          formValue.value.recurringSettings.frequency
        ) &&
        !value
      ) {
        return new Error(t(`webinar.repeatRequired`))
      }
      return true
    },
    trigger: ['input', 'blur'],
  },
  'recurringSettings.weeklyDays': {
    required: false,
    validator(_, value) {
      if (
        isLiveWebinar.value &&
        formValue.value.recurring &&
        formValue.value.recurringSettings.frequency ===
          WebinarFrequency.WEEKLY &&
        !value?.length
      ) {
        return new Error(t(`webinar.weeklyDaysRequired`))
      }
      return true
    },
    trigger: ['input', 'blur'],
  },
  'recurringSettings.monthlyOccurenceType': {
    required: false,
    validator(_, value) {
      if (
        isLiveWebinar.value &&
        formValue.value.recurring &&
        formValue.value.recurringSettings.frequency ===
          WebinarFrequency.MONTHLY &&
        !value?.trim()
      ) {
        return new Error(t(`webinar.monthlyOccurenceTypeRequired`))
      }
      return true
    },
    trigger: ['input', 'blur'],
  },
  'recurringSettings.monthlyDays': {
    required: false,
    validator(_, value) {
      if (
        isLiveWebinar.value &&
        formValue.value.recurring &&
        formValue.value.recurringSettings.frequency ===
          WebinarFrequency.MONTHLY &&
        formValue.value.recurringSettings.monthlyOccurenceType ===
          MonthlyOccurenceType.DAY &&
        !value?.length
      ) {
        return new Error(t(`webinar.monthlyDayRequired`))
      }
      return true
    },
    trigger: ['input', 'blur'],
  },
  'recurringSettings.monthlyOccurenceWeeks': {
    required: false,
    validator(_, value) {
      if (
        isLiveWebinar.value &&
        formValue.value.recurring &&
        formValue.value.recurringSettings.frequency ===
          WebinarFrequency.MONTHLY &&
        formValue.value.recurringSettings.monthlyOccurenceType ===
          MonthlyOccurenceType.CUSTOM &&
        !value?.length
      ) {
        return new Error(t(`webinar.monthlyOccurenceWeekRequired`))
      }
      return true
    },
    trigger: ['input', 'blur'],
  },
  'recurringSettings.monthlyOccurenceWeekDays': {
    required: false,
    validator(_, value) {
      if (
        isLiveWebinar.value &&
        formValue.value.recurring &&
        formValue.value.recurringSettings.frequency ===
          WebinarFrequency.MONTHLY &&
        formValue.value.recurringSettings.monthlyOccurenceType ===
          MonthlyOccurenceType.CUSTOM &&
        !value?.length
      ) {
        return new Error(t(`webinar.monthlyOccurenceWeekDayRequired`))
      }
      return true
    },
    trigger: ['input', 'blur'],
  },
}

// Add watch effect for recurring settings
watch(
  [
    () => formValue.value.endDate,
    () => formValue.value.endTime,
    () => formValue.value.timezone,
    () => formValue.value.recurring,
    () => formValue.value.recurringSettings,
  ],
  async () => {
    try {
      if (
        formValue.value.recurring &&
        formValue.value.recurringSettings &&
        formValue.value.endDate &&
        formValue.value.endTime
      ) {
        if (formValue.value.recurringSettings.endType === EndType.BY) {
          const maxEndDateData = await getMaxEndDate(
            formValue.value.recurringSettings,
            getTimezoneFormattedDate(
              formValue.value.endDate,
              formValue.value.endTime
            ),
            route.params.location_id
          )
          if (maxEndDateData) {
            maxEndDateValue.value = maxEndDateData?.maxEndDate
          } else {
            maxEndDateValue.value = null
          }
        }
        if (
          (formValue.value.recurringSettings?.endType === EndType.BY &&
            formValue.value.recurringSettings?.endDate) ||
          (formValue.value.recurringSettings?.endType === EndType.AFTER &&
            formValue.value.recurringSettings?.occurrences)
        ) {
          const text = await getRecurringText(
            formValue.value.recurringSettings,
            getTimezoneFormattedDate(
              formValue.value.endDate,
              formValue.value.endTime
            ),
            route.params.location_id
          )
          recurringText.value = text
        } else {
          recurringText.value = ''
        }
      } else {
        maxEndDateValue.value = null
        recurringText.value = ''
      }
    } catch (error) {
      console.error(error)
    }
  },
  { immediate: true, deep: true }
)

// Computed properties for form inputs
const nameValue = computed({
  get: () => formValue.value.name,
  set: (value: string) => {
    formValue.value.name = value
  },
})

const videoUrlValue = computed({
  get: () => formValue.value.videoUrl,
  set: (value: string) => {
    formValue.value.videoUrl = value
  },
})

const formIdValue = computed({
  get: () => formValue.value.formId,
  set: (value: string) => {
    formValue.value.formId = value
  },
})

// Functions
const createForms = () => {
  // Implementation for creating forms
}

const getForms = async (query?: string) => {
  isFormsLoading.value = true
  try {
    const params: any = {
      locationId: route.params.location_id,
      limit,
      skip: offset,
      type: 'form',
    }
    if (query) {
      params.query = query
    }

    const res = await FormServices.getFormsByLocationId(params)
    if (res?.data?.forms?.length > 0) {
      const list = res.data.forms.map((el: any) => ({
        value: el._id,
        label: el.name,
      }))
      formsCount.value = res.data.total
      return sortBy(list, (form: any) => form.label.toLowerCase())
    } else {
      return [
        {
          value: 'none',
          label: 'No forms',
          disabled: true,
        },
      ]
    }
  } catch (error) {
    console.error('Failed to load forms:', error)
    return [
      {
        value: 'none',
        label: 'Error loading forms',
        disabled: true,
      },
    ]
  } finally {
    isFormsLoading.value = false
  }
}

const handleScroll = async (e: Event) => {
  const currentTarget = e.currentTarget as HTMLElement

  if (
    formsCount.value > formsList.value.length &&
    currentTarget.scrollTop + currentTarget.offsetHeight >=
      currentTarget.scrollHeight - 10
  ) {
    offset += limit
    const forms = await getForms()
    formsList.value = [...formsList.value, ...forms]
  }
}

const handleSearch = debounce(async (search: string) => {
  offset = 0
  formsList.value = await getForms(search)
}, 500)

const resetForm = () => {
  selectedCard.value = webinarCards[0]?.type || 'demand'
  selectedCardLabel.value = webinarCards[0]?.title || ''
  currentStep.value = 1
  formValue.value = getDefaultFormValue()
  formsList.value = []
  formRef.value?.getForm()?.restoreValidation?.()
}

const hideModal = () => {
  resetForm()
  emitter.off(mediaCenterEvents.MEDIA_CENTER_ATTACHMENT)
  emit('update:showModal', false)
}

const toggleModal = (isShow: boolean) => {
  emit('update:showModal', isShow)
}

const continueStep = async (stepNo: number) => {
  try {
    if (stepNo === 2 && formsList.value.length === 0) {
      formsList.value = await getForms()
    }
    if (stepNo === 5) {
      await formRef.value?.getForm()?.validate()
      await loadTemplateLibrary()
      return
    }
    currentStep.value = stepNo
  } catch (error) {
    console.error(error)
  }
}

const onSelectType = (webinar: WebinarCard) => {
  selectedCard.value = webinar.type
  selectedCardLabel.value = webinar.title
}

const openMediaLibrary = () => {
  const settings = {
    companyId: store?.state?.company?.company?.id ?? '',
    altId: route.params.location_id,
    altType: 'location',
    allowedExtensions: ['video'],
    mediaType: 'video',
    selfHosted: true,
    active: true,
    maxUploadSize: {},
    contentType: 'video',
    category: 'webinars',
    subCategory: 'webinar_create',
  }

  emitter.emit(mediaCenterEvents.MEDIA_CENTER_OPEN, settings)
  toggleModal(false)
  emitter.on(mediaCenterEvents.MEDIA_CENTER_ATTACHMENT, (data: any) => {
    handleVideoSelect(data)
  })
}

const handleVideoSelect = (media: any) => {
  toggleModal(true)
  formValue.value.videoUrl = media.url
  formValue.value.videoName = media.name
  formValue.value.videoId = media.id
  emitter.emit(mediaCenterEvents.MEDIA_CENTER_CLOSE)
}

const setFormName = (formId: string | null) => {
  const form = formsList.value?.find(
    (form: FormOption) => form.value === formId
  )
  formValue.value.formName = form?.label || ''

  if (formId === null) {
    handleSearch('')
  }
}

const createWebinar = async () => {
  try {
    isCreatingLoader.value = true
    await formRef.value?.getForm()?.validate()

    const webinarProperties = {
      ...formValue.value,
      webinarType: selectedCard.value,
    }
    delete (webinarProperties as any).name

    const params = {
      locationId: route.params.location_id,
      webinarProperties,
      name: formValue.value.name,
      type: FUNNEL_TYPE.WEBINAR,
      parentId,
    }

    const { data } = await FunnelServices.createWebinar(params)
    await delay(4000)
    emit('success')
    sendNotification({
      title: t(`webinar.createNotification`),
      description: `${data.name} ${t('common.hasBeenCreated')}.`,
      type: 'success',
    })
    navigateToDetailsPage({ _id: data['id'] } as Funnel)
    hideModal()
  } catch (err) {
    isCreatingLoader.value = false
    console.error(err)
  } finally {
    isCreatingLoader.value = false
  }
}

const loadTemplateLibrary = async () => {
  await formRef.value?.getForm()?.validate()
  const webinarProperties = getSanitizedCreateWebinarProperties(
    selectedCard.value
  )
  const emitOptions = {
    type: 'webinars',
    subProduct: selectedCard.value === 'live' ? 'live' : 'onDemand',
    extras: {
      name: formValue.value.name,
      webinarProperties,
    },
  }
  emitter.emit('showTemplateLibrary', emitOptions)
}
</script>

<template>
  <div class="webinar-create-model">
    <UIModal
      :zIndex="60"
      :width="980"
      :show="showModal"
      class="webinar-type-modal"
    >
      <template #header>
        <UIModalHeader
          id="modal-header"
          type="primary"
          :title="getTitle"
          :description="getDesc"
          @close="hideModal"
        >
        </UIModalHeader>
      </template>
      <UIModalContent>
        <div
          class="flex justify-between gap-5 mb-3 webinar-card-container"
          v-if="currentStep === 1"
        >
          <UICard
            v-for="webinar of webinarCards"
            @click="onSelectType(webinar)"
            class="w-full cursor-pointer h-[320px] webinar-card overflow-hidden"
            :key="webinar.type"
            :style="{
              border: selectedCard === webinar.type ? '2px solid #2970FF' : '',
            }"
          >
            <div class="flex flex-col h-full">
              <div
                class="flex justify-center items-center h-[60%]"
                :style="{
                  background: webinar.bgColor,
                }"
              >
                <img
                  width="200"
                  :src="webinar.imageSrc"
                  alt=""
                  class="max-h-[150px] object-contain"
                />
              </div>
              <div
                class="text-center grow flex justify-center items-center px-2"
              >
                <div>
                  <UITextSmMedium class="mb-1">{{
                    webinar.title
                  }}</UITextSmMedium>
                  <UITextXsRegular>{{ webinar.description }}</UITextXsRegular>
                </div>
              </div>
            </div>
          </UICard>
        </div>
        <div v-if="currentStep > 1" class="flex h-[740px]">
          <div class="w-2/6 p-2 bg-gray-50">
            <UITextSmMedium class="mb-2">
              {{ t('funnel.steps') }}
            </UITextSmMedium>
            <UISteps
              :current="currentStep - 1"
              status="process"
              :vertical="true"
              class="create-template-stepper"
            >
              <UIStep
                :title="t('webinar.step1title') + ' ✏️'"
                :description="t('webinar.step1Desc')"
              />
              <UIStep
                :title="t('webinar.step2title') + ' ✏️'"
                :description="t('webinar.step2Desc')"
              />
              <UIStep
                :title="
                  selectedCard === 'demand'
                    ? t('webinar.step3title') + ' 📹'
                    : t('webinar.step3titleLive') + ' 🔗'
                "
                :description="
                  selectedCard === 'demand'
                    ? t('webinar.step3Desc')
                    : t('webinar.step3DescLive')
                "
              />
              <UIStep
                :title="t('webinar.step4title') + ' ✅'"
                :description="t('webinar.step4Desc')"
              />
            </UISteps>
          </div>
          <div class="w-5/6 h-100 flex flex-col">
            <div class="w-5/6 mx-auto">
              <div v-if="currentStep === 2">
                <UITextMdMedium class="mb-2">{{
                  t('webinar.webinarDetails')
                }}</UITextMdMedium>
                <UITextSmRegular class="mb-4">{{
                  t('webinar.webinarName')
                }}</UITextSmRegular>
                <UIForm
                  :model="formValue"
                  :rules="rules"
                  ref="formRef"
                  id="modal-form"
                >
                  <UIFormItem :label="t(`webinar.createModalName`)" path="name">
                    <UIInput
                      v-model="nameValue"
                      :placeholder="t(`webinar.createModalNamePlaceholder`)"
                      id="name"
                    />
                  </UIFormItem>
                  <div v-if="selectedCard === 'live'">
                    <UIFormItem
                      :label="t(`webinar.timezone`)"
                      path="timezone"
                      :rules="rules"
                    >
                      <UISelect
                        id="timezone"
                        class="mt-2"
                        filterable
                        :options="timezones"
                        :reset-menu-on-options-change="false"
                        clearable
                        :placeholder="t(`webinar.chooseTimezone`)"
                        v-model:value="formValue.timezone"
                      >
                      </UISelect>
                    </UIFormItem>
                    <div class="flex gap-4 w-full">
                      <div class="flex w-1/2">
                        <UIFormItem
                          :label="t(`common.date`)"
                          path="endDate"
                          :rules="rules"
                          class="w-full"
                        >
                          <UIDatepicker
                            :id="'date-picker'"
                            type="date"
                            :disabled="false"
                            :isDateDisabled="isPastDate"
                            v-model:value="dateValue"
                            class="w-full"
                          />
                        </UIFormItem>
                      </div>
                      <div class="flex w-1/2 gap-4">
                        <UIFormItem
                          :label="t(`webinar.startTime`)"
                          path="endTime"
                          class="w-1/2"
                          :rules="rules"
                        >
                          <UITimePicker
                            :id="'time-picker'"
                            v-model:value="endTimeValue"
                            :placeholder="t(`webinar.chooseTime`)"
                            :format="'h:mm a'"
                            :use12Hours="true"
                            class="w-full"
                            :actions="['now', 'confirm']"
                          />
                        </UIFormItem>
                        <UIFormItem
                          :label="t(`webinar.endTime`)"
                          path="webinarEndTime"
                          class="w-1/2"
                          :rules="rules"
                          v-if="
                            formValue.recurring &&
                            formValue.recurringSettings?.frequency !==
                              WebinarFrequency.NO_FIXED_TIME
                          "
                          :required="true"
                        >
                          <UITimePicker
                            :id="'webinar-end-time-picker'"
                            v-model:value="webinarEndTimeValue"
                            :placeholder="t(`webinar.chooseTime`)"
                            :format="'h:mm a'"
                            :use12Hours="true"
                            class="w-full"
                            :actions="['now', 'confirm']"
                          />
                        </UIFormItem>
                      </div>
                    </div>
                    <div class="flex gap-4 w-full" v-if="isRecurringEnabled">
                      <UIFormItem
                        path="recurring"
                        :show-label="false"
                        :show-feedback="false"
                        class="mb-2"
                      >
                        <div class="flex items-start">
                          <UISwitch
                            v-model:value="formValue.recurring"
                            id="recurring"
                          />
                          <div class="flex flex-col gap-1 ml-2">
                            <UITextSmMedium class="text-gray-700 font-medium">{{
                              t('webinar.enableRecurringWebinar')
                            }}</UITextSmMedium>
                            <UITextSmRegular
                              class="text-gray-600"
                              v-if="recurringText && formValue.recurring"
                            >
                              {{ recurringText }}
                            </UITextSmRegular>
                          </div>
                        </div>
                      </UIFormItem>
                    </div>
                    <div
                      v-if="formValue.recurring && isRecurringEnabled"
                      class="flex flex-col gap-4"
                    >
                      <div class="flex gap-2 w-full">
                        <UIFormItem
                          path="recurringSettings.frequency"
                          :label="t('webinar.recurrence')"
                          :show-feedback="false"
                        >
                          <UISelect
                            v-model:value="
                              formValue.recurringSettings.frequency
                            "
                            :options="recurringFrequencyOptions"
                            size="medium"
                            id="recurring-frequency"
                            class="w-56"
                          />
                        </UIFormItem>
                        <UIFormItem
                          path="recurringSettings.repeat"
                          :label="t('webinar.repeatEvery')"
                          v-if="
                            [
                              WebinarFrequency.WEEKLY,
                              WebinarFrequency.MONTHLY,
                            ].includes(formValue.recurringSettings.frequency)
                          "
                          :show-feedback="false"
                        >
                          <UISelect
                            v-model:value="formValue.recurringSettings.repeat"
                            :options="repeatOptions"
                            size="medium"
                            id="repeat"
                            class="w-32"
                          />
                          <UITextSmRegular class="text-gray-600 ml-2">
                            {{
                              getRepeatText(
                                formValue.recurringSettings.frequency
                              )
                            }}
                          </UITextSmRegular>
                        </UIFormItem>
                      </div>
                      <UIFormItem
                        path="recurringSettings.weeklyDays"
                        :label="t('webinar.occursOn')"
                        v-if="
                          formValue.recurringSettings.frequency ===
                          WebinarFrequency.WEEKLY
                        "
                        :show-feedback="false"
                      >
                        <UICheckboxGroup
                          v-model:value="formValue.recurringSettings.weeklyDays"
                        >
                          <div class="flex items-center gap-2">
                            <div
                              v-for="weekday in weekdayOptions"
                              :key="weekday.value"
                            >
                              <UICheckbox
                                :id="weekday.value"
                                :value="weekday.value"
                                :label="weekday.label.slice(0, 3)"
                                :disabled="
                                  formValue.recurringSettings.weeklyDays
                                    .length === 1 &&
                                  formValue.recurringSettings.weeklyDays[0] ===
                                    weekday.value
                                "
                              />
                            </div>
                          </div>
                        </UICheckboxGroup>
                      </UIFormItem>
                      <UIFormItem
                        path="recurringSettings.monthlyOccurenceType"
                        :label="t('webinar.occursOn')"
                        v-if="
                          formValue.recurringSettings.frequency ===
                          WebinarFrequency.MONTHLY
                        "
                        class="w-full"
                        :show-feedback="false"
                      >
                        <UIRadioGroup
                          v-model:value="
                            formValue.recurringSettings.monthlyOccurenceType
                          "
                          class="w-full"
                        >
                          <div class="flex flex-col gap-2 w-full">
                            <div class="flex items-center gap-2 w-full">
                              <UIFormItem
                                :show-label="false"
                                :show-feedback="false"
                              >
                                <UIRadio
                                  :label="t('webinar.day')"
                                  :value="MonthlyOccurenceType.DAY"
                                  id="day"
                                  name="monthly-occurence"
                                />
                              </UIFormItem>
                              <UIFormItem
                                path="recurringSettings.monthlyDays"
                                :show-label="false"
                                :show-feedback="false"
                              >
                                <UISelect
                                  v-model:value="monthlyOccurenceDayValue"
                                  :options="monthlyOccurenceOptions"
                                  size="medium"
                                  id="monthly-occurence"
                                  :disabled="
                                    formValue.recurringSettings
                                      .monthlyOccurenceType !==
                                    MonthlyOccurenceType.DAY
                                  "
                                  class="w-32"
                                />
                                <UITextSmRegular class="text-gray-600 ml-2">{{
                                  t('webinar.ofTheMonth')
                                }}</UITextSmRegular>
                              </UIFormItem>
                            </div>
                            <div class="flex items-center gap-2 w-full">
                              <UIFormItem
                                :show-label="false"
                                :show-feedback="false"
                              >
                                <UIRadio
                                  :value="MonthlyOccurenceType.CUSTOM"
                                  id="custom"
                                  name="monthly-occurence"
                                />
                              </UIFormItem>
                              <UIFormItem
                                path="recurringSettings.monthlyOccurenceWeeks"
                                :show-label="false"
                                :show-feedback="false"
                              >
                                <UISelect
                                  v-model:value="monthlyOccurenceWeekValue"
                                  :options="monthlyOccurenceWeekOptions"
                                  size="medium"
                                  id="monthly-occurence-week"
                                  class="w-36"
                                  :disabled="
                                    formValue.recurringSettings
                                      .monthlyOccurenceType !==
                                    MonthlyOccurenceType.CUSTOM
                                  "
                                />
                              </UIFormItem>
                              <UIFormItem
                                path="recurringSettings.monthlyOccurenceWeekDays"
                                :show-label="false"
                                :show-feedback="false"
                              >
                                <UISelect
                                  v-model:value="monthlyOccurenceWeekDayValue"
                                  :options="weekdayOptions"
                                  size="medium"
                                  id="monthly-occurence-week-day"
                                  class="w-36"
                                  :disabled="
                                    formValue.recurringSettings
                                      .monthlyOccurenceType !==
                                    MonthlyOccurenceType.CUSTOM
                                  "
                                />
                                <UITextSmRegular class="text-gray-600 ml-2">{{
                                  t('webinar.ofTheMonth')
                                }}</UITextSmRegular>
                              </UIFormItem>
                            </div>
                          </div>
                        </UIRadioGroup>
                      </UIFormItem>
                      <UIFormItem
                        :label="t('webinar.endDate')"
                        path="recurringSettings.endType"
                        class="w-full"
                        v-if="
                          formValue.recurringSettings.frequency !==
                          WebinarFrequency.NO_FIXED_TIME
                        "
                        :show-feedback="false"
                      >
                        <UIRadioGroup
                          v-model:value="formValue.recurringSettings.endType"
                          class="w-full flex items-start gap-2"
                        >
                          <div class="flex items-start w-1/2">
                            <UIFormItem :show-label="false">
                              <UIRadio
                                :value="EndType.BY"
                                id="by"
                                name="end-type"
                                :label="t('webinar.by')"
                              />
                            </UIFormItem>
                            <UIFormItem
                              path="recurringSettings.endDate"
                              :show-label="false"
                              :show-feedback="
                                formValue.recurringSettings.endType ===
                                EndType.BY
                              "
                            >
                              <UIDatepicker
                                v-model:value="endDateValue"
                                type="date"
                                id="webinar-end-date"
                                class="w-36"
                                :format="'MMM dd, yyyy'"
                                :disabled="
                                  formValue.recurringSettings.endType !==
                                  EndType.BY
                                "
                                :isDateDisabled="isEndDateDisabled"
                              />
                            </UIFormItem>
                          </div>
                          <div class="flex items-start w-1/2">
                            <UIFormItem :show-label="false">
                              <UIRadio
                                :value="EndType.AFTER"
                                id="after"
                                name="end-type"
                                :label="t('webinar.after')"
                              />
                            </UIFormItem>
                            <UIFormItem
                              path="recurringSettings.occurrences"
                              :show-label="false"
                              :show-feedback="
                                formValue.recurringSettings.endType ===
                                EndType.AFTER
                              "
                            >
                              <UIInputNumber
                                v-model:value="
                                  formValue.recurringSettings.occurrences
                                "
                                class="w-20"
                                :min="1"
                                id="occurrences"
                                :precision="0"
                                :step="1"
                                :max="50"
                                :showButton="false"
                                :disabled="
                                  formValue.recurringSettings.endType !==
                                  EndType.AFTER
                                "
                              />
                              <UITextSmRegular class="text-gray-600 ml-2">{{
                                t('webinar.occurrences')
                              }}</UITextSmRegular>
                            </UIFormItem>
                          </div>
                        </UIRadioGroup>
                      </UIFormItem>
                    </div>
                  </div>
                </UIForm>
              </div>
              <div v-if="currentStep === 3">
                <UITextMdMedium class="mb-2">{{
                  t(`webinar.configureForm`)
                }}</UITextMdMedium>
                <UITextSmRegular class="mb-4">{{
                  t(`webinar.selectForm`)
                }}</UITextSmRegular>
                <UIForm
                  :model="formValue"
                  :rules="rules"
                  ref="formRef"
                  id="modal-form"
                >
                  <UIFormItem
                    :label="t(`webinar.selectForm`)"
                    path="name"
                    :show-label="false"
                  >
                    <UISelect
                      id="formselection"
                      class="mt-2"
                      filterable
                      :options="formsList || []"
                      :reset-menu-on-options-change="false"
                      :loading="isFormsLoading"
                      @scroll="handleScroll"
                      clearable
                      @search="handleSearch"
                      remote
                      :placeholder="t('webinar.step2title')"
                      v-model:value="formIdValue"
                      @update:value="formId => setFormName(formId)"
                    >
                      <template #empty>
                        <div class="h-100 w-100 border-solid">
                          <UITextSmRegular>{{
                            t('webinar.noForms')
                          }}</UITextSmRegular>
                          <UIDivider class="my-0" />
                          <UITextXsMedium>
                            <a
                              href="javascript:void(0);"
                              class="ml-1 text-sky-500"
                              @click="createForms"
                              >{{ t('webinar.redirectToFormsBuilder') }}</a
                            ></UITextXsMedium
                          >
                        </div>
                      </template>
                    </UISelect>
                  </UIFormItem>
                </UIForm>
              </div>
              <div v-if="currentStep === 4 && selectedCard === 'demand'">
                <UITextMdMedium class="mb-2">{{
                  t('webinar.step3title')
                }}</UITextMdMedium>
                <UITextSmRegular class="mb-4">{{
                  t('webinar.step3Desc')
                }}</UITextSmRegular>
                <UIForm
                  :model="formValue"
                  :rules="rules"
                  ref="formRef"
                  id="modal-form"
                >
                  <UIFormItem
                    :label="t('webinar.selectWebinarFile')"
                    path="name"
                  >
                    <UIInputGroup style="max-width: 400px">
                      <UIInput
                        id="media-url"
                        :disabled="false"
                        v-model="videoUrlValue"
                        :placeholder="
                          t('webinar.selectWebinarFilePlaceholder')
                        "
                      />
                      <UIButton id="select-media" @click="openMediaLibrary">
                        <ImagePlusIcon class="h-4 w-5" />
                      </UIButton>
                    </UIInputGroup>
                  </UIFormItem>
                </UIForm>
              </div>
              <div v-if="currentStep === 4 && selectedCard === 'live'">
                <UITextMdMedium class="mb-2">{{
                  t('webinar.step3titleLive')
                }}</UITextMdMedium>
                <UITextSmRegular class="mb-4">{{
                  t('webinar.step3DescLive')
                }}</UITextSmRegular>
                <UIForm
                  :model="formValue"
                  :label="t('webinar.meetingLink')"
                  :rules="rules"
                  ref="formRef"
                  id="modal-form"
                >
                  <UIFormItem
                    :label="t('webinar.step3DescLive')"
                    path="videoUrl"
                  >
                    <UIInputGroup style="max-width: 400px">
                      <UIInput
                        id="media-url"
                        v-model="videoUrlValue"
                        placeholder="https://example.com/video/webinar"
                      />
                    </UIInputGroup>
                  </UIFormItem>
                </UIForm>
              </div>
              <div v-if="currentStep === 5">
                <UITextMdMedium class="mb-2">{{
                  t('webinar.selectTemplate')
                }}</UITextMdMedium>
                <UITextSmRegular class="mb-4">{{
                  t('webinar.chooseTemplate')
                }}</UITextSmRegular>
                <div class="grid grid-cols-2 gap-4">
                  <UICard
                    v-for="template in templateList"
                    :key="template.value"
                    class="w-full cursor-pointer h-[180px] template-card"
                    @click="formValue.templateName = template.value"
                    :style="{
                      pointerEvents:
                        formValue.templateName === template.value
                          ? 'none'
                          : 'auto',
                      border:
                        formValue.templateName === template.value
                          ? '2px solid #2970FF'
                          : '',
                    }"
                  >
                    <div class="flex flex-col h-full pt-2 px-2">
                      <div
                        class="flex justify-center items-center h-[80%] rounded-md"
                        :style="{
                          backgroundImage: `url(${template.imgUrl})`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'top',
                        }"
                      ></div>
                      <div class="h-[20%] flex items-center justify-center">
                        <UITextSmMedium class="text-gray-600">{{
                          template.templateName
                        }}</UITextSmMedium>
                      </div>
                    </div>
                  </UICard>
                </div>
              </div>
            </div>
            <div class="space-x-2 mt-auto text-right">
              <UIButton
                id="prev"
                :disabled="currentStep <= 2"
                @click="continueStep(currentStep - 1)"
                >{{ t('common.prev') }}</UIButton
              >
              <UIButton
                v-if="currentStep === 5"
                id="create"
                @click="createWebinar"
                :disabled="isNextStepDisabled"
                :loading="isCreatingLoader"
                type="primary"
                >{{ t('common.create') }}</UIButton
              >
              <UIButton
                v-else
                id="next"
                @click="continueStep(currentStep + 1)"
                :disabled="isNextStepDisabled"
                type="primary"
                >{{ t('common.next') }}</UIButton
              >
            </div>
          </div>
        </div>
      </UIModalContent>
      <template #footer>
        <UIModalFooter
          v-if="currentStep === 1"
          :positiveText="t('common.continue')"
          :negativeText="t('common.cancel')"
          @positive-click="continueStep(2)"
          @negative-click="hideModal"
          id="modal-footer"
          type="primary"
        />
      </template>
    </UIModal>
  </div>
</template>

<style>
.webinar-card .hl-card,
.template-card .hl-card {
  border-radius: 16px;
}
.webinar-card .hl-card-content,
.template-card .hl-card-content {
  padding: 0 !important;
  height: 100%;
}
.webinar-type-modal .hl-modal-heading .title {
  padding-bottom: 0;
}
.webinar-type-modal {
  z-index: 75;
}
.create-template-stepper .n-step-content-header__title,
.create-template-stepper .n-step-content__description {
  font-size: 14px;
}
.media-modal-picker {
  z-index: 99;
}
</style>
