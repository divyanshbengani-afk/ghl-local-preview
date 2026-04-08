<script setup lang="ts">
import { useFunnelSettingsHelper } from '@/composition/useFunnelSettingsHelper'
import {
  EndType,
  MonthlyOccurenceType,
  useWebinarHelper,
  WebinarEditFormValue,
  WebinarFrequency,
  Weekdays,
} from '@/composition/useWebinarHelper'
import config from '@/config'
import { timezones } from '@/helper/const'
import { useVueI18n } from '@/plugin/vue-i18n'
import {
  Funnel,
  FunnelServices,
  WebinarProperties,
} from '@/service/FunnelService'
import { ArrowLeftIcon } from '@gohighlevel/ghl-icons/24/outline'
import {
  UIButton,
  UICard,
  UICheckbox,
  UICheckboxGroup,
  UIDatepicker,
  UIForm,
  UIFormItem,
  UIHeader,
  UIInput,
  UIInputNumber,
  UIRadio,
  UIRadioGroup,
  UISelect,
  UISwitch,
  UITextMdMedium,
  UITextSmMedium,
  UITextSmRegular,
  UITimePicker,
} from '@gohighlevel/ghl-ui'
import moment from 'moment-timezone'
import { FormInst, FormRules } from 'naive-ui/es/form'
import { computed, inject, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

const t = useVueI18n()
const route = useRoute()

const funnelSettings = ref<Funnel>()

const formValue = ref<WebinarEditFormValue>({
  name: undefined,
  timezone: 'America/New_York',
  endDate: '',
  webinarEndTime: '',
  endTime: '',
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

const { fetchFunnel, updateFunnelName, saving } = useFunnelSettingsHelper()
const {
  recurringFrequencyOptions,
  monthlyOccurenceOptions,
  weekdayOptions,
  monthlyOccurenceWeekOptions,
  repeatOptions,
  canEditEndDateTime,
  dateValue,
  endDateValue,
  maxEndDateValue,
  endTimeValue,
  webinarEndTimeValue,
  getRecurringText,
  getMaxEndDate,
  getRepeatText,
  monthlyOccurenceWeekDayValue,
  monthlyOccurenceWeekValue,
  monthlyOccurenceDayValue,
  getSanitizedUpdateWebinarProperties,
  getTimezoneFormattedDate,
  isPastDate,
  isEndDateDisabled,
  isRecurringOccurrencesZero,
} = useWebinarHelper(formValue)

const props = defineProps<{
  funnel: Funnel
}>()

const emit = defineEmits<{
  (e: 'toggle-show', payload: boolean): void
  (e: 'success'): void
}>()

onMounted(async () => {
  const funnel = await fetchFunnel(props.funnel._id)
  funnelSettings.value = funnel
  initializeWebinarFormValues(funnel)
})

const toggleWebinarEdit = (show: boolean) => {
  emit('toggle-show', show)
}

const store = inject<any>('store')
const formRef = ref<{ getForm: () => FormInst } | null>()
const recurringText = ref('')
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
  timezone: {
    required: true,
    validator(_, value) {
      if (isLive.value && !value?.trim()) {
        return new Error(t(`webinar.timezoneRequired`))
      }
      return true
    },
    trigger: ['input', 'blur'],
  },
  endDate: {
    required: true,
    validator(_, value) {
      if (isLive.value && !value?.trim()) {
        return new Error(t(`webinar.dateRequired`))
      }
      return true
    },
    trigger: ['input', 'blur'],
  },
  endTime: {
    required: true,
    validator(_, value) {
      if (isLive.value && !value?.trim()) {
        return new Error(t(`webinar.timeRequired`))
      }
      return true
    },
    trigger: ['input', 'blur'],
  },
  webinarEndTime: {
    required: false,
    validator(_, value) {
      if (
        isLive.value &&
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
          isLive.value &&
          formValue.value.recurring &&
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
      })
    },
    trigger: ['input', 'blur'],
  },
  'recurringSettings.occurrences': {
    required: false,
    validator(_, value) {
      if (
        isLive.value &&
        formValue.value.recurring &&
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
      if (isLive.value && formValue.value.recurring && !value?.trim()) {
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
        isLive.value &&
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
        isLive.value &&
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
        isLive.value &&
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
        isLive.value &&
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
        isLive.value &&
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
        isLive.value &&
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

const initializeWebinarFormValues = (funnel: Funnel) => {
  const { webinarProperties = {} as WebinarProperties } = funnel
  // Basic webinar properties
  formValue.value.name = funnel.name
  formValue.value.timezone =
    funnel.webinarProperties?.timezone || 'America/New_York'
  formValue.value.endDate = funnel.webinarProperties?.endDate || ''
  formValue.value.webinarEndTime =
    funnel.webinarProperties?.webinarEndTime || ''
  formValue.value.endTime = funnel.webinarProperties?.endTime || ''
  formValue.value.recurring = funnel.webinarProperties?.recurring || false

  const recurringSettings: WebinarProperties['recurringSettings'] =
    webinarProperties?.recurringSettings || {}

  // Recurring settings
  formValue.value.recurringSettings.frequency =
    (recurringSettings?.frequency as WebinarFrequency) || WebinarFrequency.DAILY
  formValue.value.recurringSettings.repeat = recurringSettings?.repeat || 1
  formValue.value.recurringSettings.weeklyDays =
    recurringSettings?.weeklyDays || [Weekdays.MONDAY]
  if (recurringSettings?.monthlyDays) {
    formValue.value.recurringSettings.monthlyOccurenceType =
      MonthlyOccurenceType.DAY
    formValue.value.recurringSettings.monthlyDays =
      recurringSettings?.monthlyDays
  } else if (
    recurringSettings?.monthlyOccurenceWeekDays &&
    recurringSettings?.monthlyOccurenceWeeks
  ) {
    formValue.value.recurringSettings.monthlyOccurenceType =
      MonthlyOccurenceType.CUSTOM
    formValue.value.recurringSettings.monthlyOccurenceWeekDays =
      recurringSettings?.monthlyOccurenceWeekDays
    formValue.value.recurringSettings.monthlyOccurenceWeeks =
      recurringSettings?.monthlyOccurenceWeeks
  } else {
    formValue.value.recurringSettings.monthlyOccurenceType =
      MonthlyOccurenceType.DAY
    formValue.value.recurringSettings.monthlyDays = [1]
  }
  if (recurringSettings?.endDate) {
    formValue.value.recurringSettings.endDate = recurringSettings?.endDate
    formValue.value.recurringSettings.endType = EndType.BY
  } else {
    formValue.value.recurringSettings.endDate = moment()
      .add(7, 'days')
      .format('YYYY-MM-DD')
    formValue.value.recurringSettings.endType = EndType.AFTER
    formValue.value.recurringSettings.occurrences =
      recurringSettings?.occurrences || 7
  }
}

const updateWebinar = async () => {
  try {
    const payload = getSanitizedUpdateWebinarProperties()

    await FunnelServices.updateWebinar({
      funnelId: props.funnel._id,
      payload: {
        webinarProperties: payload,
      },
    })
  } catch (error) {
    console.error(error)
  }
}

const saveWebinar = async () => {
  try {
    funnelSettings.value.name = formValue.value.name
    const payload = {
      funnelId: funnelSettings.value._id,
      funnelName: funnelSettings.value.name,
    }
    await updateFunnelName(route.params.location_id, payload)

    if (isLive.value && isRecurringEnabled.value) {
      await updateWebinar()
    }

    emit('success')
    toggleWebinarEdit(false)
  } catch (error) {
    console.error(error)
  }
}

const saveWebinarChanges = async () => {
  formRef.value
    ?.getForm()
    .validate()
    .then(async valid => {
      if (valid) {
        await saveWebinar()
      }
    })
}

const isLive = computed(() => {
  return props.funnel.webinarProperties?.webinarType === 'live'
})

const isRecurringEnabled = computed(() => {
  return (
    store?.getters?.['featureFlags/getForLocation']?.(
      'funnels.recurringWebinar'
    ) ?? false
  )
})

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
      if (formValue.value.recurring) {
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

const handleWorkflowRecipe = () => {
  const url = `${window.location.origin}/v2/location/${route.params.location_id}/automation/new-workflow?highlightedCardId=${config.WEBINAR_WORKFLOW_RECIPE_ID}`
  window.open(url, '_blank')
}

const viewFormSubmissions = () => {
  const url = `${window.location.origin}/v2/location/${route.params.location_id}/form-builder/submissions?id=${funnelSettings.value.webinarProperties?.formId}&page=1&limit=25`
  window.open(url, '_blank')
}
</script>

<template>
  <UIHeader
    id="webinar-edit-header"
    :title="t('webinar.editWebinar')"
    :primaryText="t('common.save')"
    :secondaryText="t('common.cancel')"
    @primaryClick="saveWebinarChanges"
    :primaryButtonConfig="{
      loading: saving,
      disabled: saving,
    }"
    @secondaryClick="toggleWebinarEdit(false)"
  >
    <template #back>
      <UIButton
        id="edit-back"
        type="default"
        size="medium"
        :text="true"
        @click="toggleWebinarEdit(false)"
      >
        <ArrowLeftIcon class="w-4 h-4 mr-1" />
        <UITextSmMedium>{{ t('common.back') }}</UITextSmMedium>
      </UIButton>
    </template>
  </UIHeader>
  <UIForm :model="formValue" :rules="rules" ref="formRef" id="modal-form">
    <div class="flex mb-3">
      <div class="w-1/3">
        <UITextSmMedium class="text-gray-700">{{
          t('webinar.step1title')
        }}</UITextSmMedium>
        <UITextSmRegular class="text-gray-600">{{
          t('webinar.updateWebinarDetails')
        }}</UITextSmRegular>
      </div>
      <div class="w-2/3">
        <UICard>
          <UIFormItem :label="t(`webinar.createModalName`)" path="name">
            <UIInput
              v-model:value="formValue.name"
              :placeholder="t(`webinar.createModalNamePlaceholder`)"
              id="name"
            />
          </UIFormItem>
          <UIFormItem
            :label="t(`webinar.timezone`)"
            path="timezone"
            v-if="isLive && isRecurringEnabled"
          >
            <UISelect
              v-model:value="formValue.timezone"
              :options="timezones"
              size="medium"
              id="timezone"
            />
          </UIFormItem>
          <div class="flex w-full gap-4" v-if="isLive && isRecurringEnabled">
            <div class="flex w-1/2">
              <UIFormItem
                :label="t(`webinar.date`)"
                path="endDate"
                class="w-full"
              >
                <UIDatepicker
                  v-model:value="dateValue"
                  type="date"
                  id="end-date"
                  class="w-full"
                  :disabled="!canEditEndDateTime"
                  :isDateDisabled="isPastDate"
                />
              </UIFormItem>
            </div>
            <div class="flex w-1/2 gap-4" v-if="isRecurringEnabled">
              <UIFormItem
                :label="t(`webinar.startTime`)"
                path="endTime"
                class="w-1/2"
              >
                <UITimePicker
                  id="end-time"
                  v-model:value="endTimeValue"
                  :format="'h:mm a'"
                  :use12Hours="true"
                  class="w-full"
                  :actions="['now', 'confirm']"
                  :disabled="!canEditEndDateTime"
                />
              </UIFormItem>
              <UIFormItem
                :label="t(`webinar.endTime`)"
                path="webinarEndTime"
                class="w-1/2"
                v-if="
                  isRecurringEnabled &&
                  formValue.recurring &&
                  formValue.recurringSettings?.frequency !==
                    WebinarFrequency.NO_FIXED_TIME
                "
                :required="true"
              >
                <UITimePicker
                  id="webinar-end-time"
                  v-model:value="webinarEndTimeValue"
                  :format="'h:mm a'"
                  :use12Hours="true"
                  class="w-full"
                  :actions="['now', 'confirm']"
                />
              </UIFormItem>
            </div>
          </div>
        </UICard>
      </div>
    </div>
    <div class="flex mb-3" v-if="isLive && isRecurringEnabled">
      <div class="w-1/3">
        <UITextSmMedium class="text-gray-700">{{
          t('webinar.recurringWebinar')
        }}</UITextSmMedium>
        <UITextSmRegular class="text-gray-600">{{
          t('webinar.recurringWebinarDesc')
        }}</UITextSmRegular>
      </div>
      <div class="w-2/3">
        <UICard>
          <UIFormItem path="recurring">
            <div class="flex items-start">
              <UISwitch v-model:value="formValue.recurring" id="recurring" />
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
          <div v-if="formValue.recurring" class="flex flex-col gap-4">
            <div class="flex gap-2 w-full">
              <UIFormItem
                path="recurringSettings.frequency"
                :label="t('webinar.recurrence')"
                :show-feedback="false"
              >
                <UISelect
                  v-model:value="formValue.recurringSettings.frequency"
                  :options="recurringFrequencyOptions"
                  size="medium"
                  id="recurring-frequency"
                  class="w-56"
                />
              </UIFormItem>
              <UIFormItem
                path="recurringSettings.repeat"
                :label="t('webinar.repeatEvery')"
                :show-feedback="false"
                v-if="
                  [WebinarFrequency.WEEKLY, WebinarFrequency.MONTHLY].includes(
                    formValue.recurringSettings.frequency
                  )
                "
              >
                <UISelect
                  v-model:value="formValue.recurringSettings.repeat"
                  :options="repeatOptions"
                  size="medium"
                  id="repeat"
                  class="w-32"
                />
                <UITextSmRegular class="text-gray-600 ml-2">
                  {{ getRepeatText(formValue.recurringSettings.frequency) }}
                </UITextSmRegular>
              </UIFormItem>
            </div>
            <UIFormItem
              path="recurringSettings.weeklyDays"
              :label="t('webinar.occursOn')"
              :show-feedback="false"
              v-if="
                formValue.recurringSettings.frequency ===
                WebinarFrequency.WEEKLY
              "
            >
              <UICheckboxGroup
                v-model:value="formValue.recurringSettings.weeklyDays"
              >
                <div class="flex items-center gap-2">
                  <div v-for="weekday in weekdayOptions" :key="weekday.value">
                    <UICheckbox
                      :id="weekday.value"
                      :value="weekday.value"
                      :label="weekday.label.slice(0, 3)"
                      :disabled="
                        formValue.recurringSettings.weeklyDays.length === 1 &&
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
              :show-feedback="false"
              v-if="
                formValue.recurringSettings.frequency ===
                WebinarFrequency.MONTHLY
              "
              class="w-full"
            >
              <UIRadioGroup
                v-model:value="formValue.recurringSettings.monthlyOccurenceType"
                class="w-full"
              >
                <div class="flex flex-col gap-2 w-full">
                  <div class="flex items-center gap-2 w-full">
                    <UIRadio
                      :label="t('webinar.day')"
                      :value="MonthlyOccurenceType.DAY"
                      id="day"
                      name="monthly-occurence"
                    />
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
                          formValue.recurringSettings.monthlyOccurenceType !==
                          MonthlyOccurenceType.DAY
                        "
                        class="w-32"
                      />
                    </UIFormItem>
                    <UITextSmRegular class="text-gray-600 ml-2">{{
                      t('webinar.ofTheMonth')
                    }}</UITextSmRegular>
                  </div>
                  <div class="flex items-center gap-2 w-full">
                    <UIRadio
                      :label="''"
                      :value="MonthlyOccurenceType.CUSTOM"
                      id="custom"
                      name="monthly-occurence"
                    />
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
                          formValue.recurringSettings.monthlyOccurenceType !==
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
                          formValue.recurringSettings.monthlyOccurenceType !==
                          MonthlyOccurenceType.CUSTOM
                        "
                      />
                    </UIFormItem>
                    <UITextSmRegular class="text-gray-600 ml-2">{{
                      t('webinar.ofTheMonth')
                    }}</UITextSmRegular>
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
                      :label="t('webinar.by')"
                      :value="EndType.BY"
                      id="by"
                      name="end-type"
                    />
                  </UIFormItem>
                  <UIFormItem
                    path="recurringSettings.endDate"
                    :show-label="false"
                    :show-feedback="
                      formValue.recurringSettings.endType === EndType.BY
                    "
                  >
                    <UIDatepicker
                      v-model:value="endDateValue"
                      type="date"
                      id="webinar-end-date"
                      class="w-36"
                      :format="'MMM dd, yyyy'"
                      :disabled="
                        formValue.recurringSettings.endType !== EndType.BY
                      "
                      :isDateDisabled="isEndDateDisabled"
                    />
                  </UIFormItem>
                </div>
                <div class="flex items-start w-1/2">
                  <UIFormItem :show-label="false">
                    <UIRadio
                      :label="t('webinar.after')"
                      :value="EndType.AFTER"
                      id="after"
                      name="end-type"
                    />
                  </UIFormItem>
                  <UIFormItem
                    path="recurringSettings.occurrences"
                    :show-label="false"
                    :show-feedback="
                      formValue.recurringSettings.endType === EndType.AFTER
                    "
                  >
                    <UIInputNumber
                      v-model:value="formValue.recurringSettings.occurrences"
                      class="w-20"
                      :min="1"
                      id="occurrences"
                      :precision="0"
                      :step="1"
                      :max="50"
                      :showButton="false"
                      :disabled="
                        formValue.recurringSettings.endType !== EndType.AFTER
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
        </UICard>
      </div>
    </div>
  </UIForm>
  <div class="flex mb-3">
    <div class="w-1/3">
      <UITextSmMedium class="text-gray-700">{{
        t('webinar.automationWorkflow')
      }}</UITextSmMedium>
      <UITextSmRegular class="text-gray-600">{{
        t('webinar.automateWebinars')
      }}</UITextSmRegular>
    </div>
    <div class="w-2/3">
      <UICard>
        <div class="flex">
          <div class="flex-1">
            <UITextMdMedium class="text-gray-700">{{
              t('webinar.automationWorkflowRecipe')
            }}</UITextMdMedium>
            <UITextSmRegular class="text-gray-600">{{
              t('webinar.manageWorkflow')
            }}</UITextSmRegular>
          </div>
          <div class="flex-none">
            <UIButton
              id="workflow-recipe"
              type="default"
              size="medium"
              @click="handleWorkflowRecipe"
            >
              {{ t('webinar.webinarRecipe') }}
            </UIButton>
          </div>
        </div>
      </UICard>
    </div>
  </div>
  <div class="flex">
    <div class="w-1/3">
      <UITextSmMedium class="text-gray-700">{{
        t('webinar.guestsRegistrations')
      }}</UITextSmMedium>
      <UITextSmRegular class="text-gray-600">{{
        t('webinar.viewWebinarGuests')
      }}</UITextSmRegular>
    </div>
    <div class="w-2/3">
      <UICard>
        <div class="flex">
          <div class="flex-1">
            <UITextMdMedium class="text-gray-700">{{
              t('webinar.allGuestsRegistrations')
            }}</UITextMdMedium>
          </div>
          <div class="flex-none">
            <UIButton
              id="workflow-recipe"
              type="default"
              size="medium"
              @click="viewFormSubmissions"
            >
              {{ t('common.view') }}
            </UIButton>
          </div>
        </div>
      </UICard>
    </div>
  </div>
</template>
