<script name="FunnelWebsiteCloneModal" setup lang="ts">
import { useEvent } from '@/composition/useEvent'
import { useVueI18n } from '@/plugin/vue-i18n'
import {
  CloneFunnelToLocationParams,
  Funnel,
  FunnelServices,
} from '@/service/FunnelService'
import { FUNNEL_TYPE } from '@/types'
import { CheckDone01Icon } from '@gohighlevel/ghl-icons/24/outline'
import {
  UIDatepicker,
  UIForm,
  UIFormItem,
  UIInput,
  UIModal,
  UIModalContent,
  UIModalFooter,
  UIModalHeader,
  UITimePicker,
} from '@gohighlevel/ghl-ui'
import moment from 'moment'
import { FormInst, FormItemRule, FormRules } from 'naive-ui/es/form'
import { computed, ref, watchEffect } from 'vue'
import UILocationPicker from '../common/UILocationPicker.vue'

const props = defineProps<{
  showModal: boolean
  funnelDetails?: Funnel
}>()

const emit = defineEmits<{
  (e: 'update:showModal', payload: boolean): void
  (e: 'success'): void
}>()

const t = useVueI18n()
const { sendNotification, delay } = useEvent()
const formRef = ref<{ getForm: () => FormInst } | null>()
const processing = ref(false)
const formValid = ref(false)
const rules: FormRules = {
  name: {
    required: true,
    message: t('common.folderNameValidation'),
    trigger: ['input', 'blur'],
  },
  locations: [
    {
      type: 'array',
      required: true,
      message: t('common.cloneLocationValidation'),
      trigger: ['input', 'Change'],
    },
    {
      validator(_rule: FormItemRule, value: string[]) {
        return !(value.length > 3)
      },
      message: t('common.cloneLocationMaxValidation'),
      trigger: ['change'],
    },
  ],
  endDate: {
    validator(_, value) {
      if (isLiveWebinar.value && !value) {
        return new Error(t('webinar.dateRequired'))
      }
      return true
    },
    trigger: ['input', 'blur'],
  },
  endTime: {
    validator(_, value) {
      if (isLiveWebinar.value && !value) {
        return new Error(t('webinar.timeRequired'))
      }
      return true
    },
    trigger: ['input', 'blur'],
  },
}

const formValue = ref<{
  name: string
  locations: string[]
  endDate?: string
  endTime?: string
}>({
  name: '',
  locations: [],
  endDate: undefined,
  endTime: undefined,
})

const isLiveWebinar = computed(() => {
  return (
    props.funnelDetails?.type === FUNNEL_TYPE.WEBINAR &&
    props.funnelDetails?.webinarProperties?.webinarType === 'live'
  )
})

const hideModal = () => {
  emit('update:showModal', false)
}

const submitCallback = async () => {
  try {
    processing.value = true
    await formRef.value?.getForm()?.validate()
    const cloneParams: CloneFunnelToLocationParams = {
      funnelId: props.funnelDetails._id,
      funnelName: formValue.value.name,
      locationIds: formValue.value.locations,
    }

    // Add webinar properties for live webinars
    if (isLiveWebinar.value) {
      cloneParams.webinarProperties = {
        endDate: formValue.value.endDate,
        endTime: formValue.value.endTime,
      }
    }

    await FunnelServices.cloneFunnelToLocations(cloneParams)
    await delay(3000)
    emit('success')
    hideModal()
    sendNotification({
      title: `${t('common.cloneInProgress')}...`,
      type: 'success',
    })
  } catch (err) {
    console.error(err)
  } finally {
    processing.value = false
  }
}

watchEffect(() => {
  formValue.value.name = props?.funnelDetails?.name
    ? props.funnelDetails.name + ' Copy'
    : ''
  formValue.value.locations = []

  // Pre-populate webinar fields with existing values when modal opens
  if (isLiveWebinar.value && props.funnelDetails?.webinarProperties) {
    const webinarProps = props.funnelDetails.webinarProperties
    formValue.value.endDate = webinarProps.endDate
    formValue.value.endTime = webinarProps.endTime
  }
})

// Watch form validity
const isFormValid = computed(() => {
  const hasName =
    !!formValue.value.name && formValue.value.name.trim().length > 0
  const hasLocations =
    formValue.value.locations &&
    formValue.value.locations.length > 0 &&
    formValue.value.locations.length <= 3

  if (isLiveWebinar.value) {
    const hasEndDate = !!formValue.value.endDate
    const hasEndTime = !!formValue.value.endTime
    return hasName && hasLocations && hasEndDate && hasEndTime
  }

  return hasName && hasLocations
})

watchEffect(() => {
  formValid.value = isFormValid.value
})

const getTexts = () => {
  const text = {
    title: t('funnel.cloneModalTitle'),
    name: t('funnel.createModalName'),
  }

  if (props.funnelDetails?.type === FUNNEL_TYPE.WEBSITE) {
    text.title = t('website.cloneModalTitle')
    text.name = t('website.createModalName')
  }
  if (props.funnelDetails?.isStoreActive) {
    text.title = t('store.cloneModalTitle')
    text.name = t('store.createModalName')
  }
  if (props.funnelDetails?.type === FUNNEL_TYPE.WEBINAR) {
    text.title = t('webinar.cloneModalTitle')
    text.name = t('webinar.createModalName')
  }
  return text
}
const text = computed(() => getTexts())

const onChangeDateOnly = (value: number | null) => {
  if (value && formValue.value.endTime) {
    // Combine the new date with existing time
    const dateStr = moment(value).format('YYYY-MM-DD')
    const timeStr = formValue.value.endTime // Already in 24-hour format
    const combinedDateTime = moment(`${dateStr} ${timeStr}`, 'YYYY-MM-DD HH:mm')
    formValue.value.endDate = combinedDateTime.format('YYYY-MM-DDTHH:mm:ssZ')
  } else if (value) {
    // Just date selected, no time yet
    const dateStr = moment(value).format('YYYY-MM-DD')
    formValue.value.endDate = `${dateStr}T00:00:00Z`
  }
}
const onChangeTimeOnly = (value: string | null) => {
  if (value) {
    // Convert 12-hour format to 24-hour format for backend storage
    formValue.value.endTime = convertTo24Hour(value)
    if (formValue.value.endDate) {
      // Combine existing date with new time
      const dateStr = moment(formValue.value.endDate).format('YYYY-MM-DD')
      const timeStr = convertTo24Hour(value)
      const combinedDateTime = moment(
        `${dateStr} ${timeStr}`,
        'YYYY-MM-DD HH:mm'
      )
      formValue.value.endDate = combinedDateTime.format('YYYY-MM-DDTHH:mm:ssZ')
    }
  }
}

const convertTo24Hour = (time12h: string) => {
  return moment(time12h, 'h:mm A').format('HH:mm')
}

const dateValue = computed({
  get: () => {
    if (formValue.value.endDate) {
      return moment(formValue.value.endDate).valueOf()
    }
    return undefined
  },
  set: (value: number | null) => {
    onChangeDateOnly(value)
  },
})
const timeValue = computed({
  get: () => {
    if (formValue.value.endTime) {
      // Convert 24-hour format to a timestamp for today with that time for the UI component
      const today = moment().format('YYYY-MM-DD')
      const timeStr = formValue.value.endTime
      return moment(`${today} ${timeStr}`, 'YYYY-MM-DD HH:mm').valueOf()
    }
    return undefined
  },
  set: (value: number | null) => {
    if (value) {
      // Convert timestamp to 12-hour format string, then handle the conversion
      const timeString = moment(value).format('h:mm A')
      onChangeTimeOnly(timeString)
    }
  },
})
</script>

<template>
  <UIModal :show="showModal" id="modal">
    <template #header>
      <UIModalHeader
        type="primary"
        :title="text.title"
        :icon="CheckDone01Icon"
        @close="hideModal"
        id="modal-header"
      >
      </UIModalHeader>
    </template>
    <!--  content goes here  -->
    <UIModalContent>
      <UIForm :model="formValue" :rules="rules" ref="formRef" id="modal-form">
        <UIFormItem :label="text.name" path="name">
          <UIInput
            v-model="formValue.name"
            :placeholder="text.name"
            id="name"
          />
        </UIFormItem>
        <!-- Live Webinar Date/Time Fields -->
        <template v-if="isLiveWebinar">
          <div class="flex gap-4 w-full">
            <UIFormItem
              :label="t(`common.date`)"
              path="endDate"
              :rules="[rules.endDate]"
              class="flex-1"
            >
              <UIDatepicker
                :id="'date-picker'"
                type="date"
                :disabled="false"
                :isDateDisabled="
                  function le(e) {
                    const today = new Date()
                    today.setHours(0, 0, 0, 0)
                    return new Date(e) < today
                  }
                "
                v-model:value="dateValue"
                :style="{
                  width: '100%',
                }"
              />
            </UIFormItem>
            <UIFormItem
              :label="t(`common.time`)"
              path="endTime"
              :rules="[rules.endTime]"
              class="flex-1"
            >
              <UITimePicker
                :id="'time-picker'"
                v-model:value="timeValue"
                :placeholder="t(`webinar.chooseTime`)"
                :format="'h:mm a'"
                :use12Hours="true"
                :style="{
                  width: '100%',
                }"
              />
            </UIFormItem>
          </div>
        </template>
        <UIFormItem :label="t('common.cloneLocationMaxLabel')" path="locations">
          <UILocationPicker
            v-model="formValue.locations"
            :add-current-location="true"
            :multi-select="true"
          />
        </UIFormItem>
      </UIForm>
    </UIModalContent>
    <template #footer>
      <UIModalFooter
        :positiveText="t('common.confirm')"
        :negativeText="t('common.cancel')"
        @positive-click="submitCallback"
        @negative-click="hideModal"
        :loading="processing"
        :disabled="processing || !formValid"
        id="modal-footer"
        type="primary"
      >
      </UIModalFooter>
    </template>
  </UIModal>
</template>
