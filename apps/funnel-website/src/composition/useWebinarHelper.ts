import { useVueI18n } from '@/plugin/vue-i18n'
import {
  CreateWebinarProperties,
  FunnelServices,
  RRuleParams,
  UpdateWebinarProperties,
  WebinarType,
} from '@/service/FunnelService'
import capitalize from 'lodash/capitalize'
import toLower from 'lodash/toLower'
import moment from 'moment-timezone'
import { computed, Ref, ref } from 'vue'

export enum WebinarFrequency {
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
  MONTHLY = 'MONTHLY',
  NO_FIXED_TIME = 'NO_FIXED_TIME',
}

export enum Weekdays {
  SUNDAY = 'SU',
  MONDAY = 'MO',
  TUESDAY = 'TU',
  WEDNESDAY = 'WE',
  THURSDAY = 'TH',
  FRIDAY = 'FR',
  SATURDAY = 'SA',
}

export enum MonthlyOccurenceType {
  DAY = 'day',
  CUSTOM = 'custom',
}
export enum EndType {
  AFTER = 'after',
  BY = 'by',
}

export interface RecurringSettings {
  frequency: WebinarFrequency
  repeat: number
  endDate: string | undefined
  occurrences: number
  endType: EndType
  weeklyDays: Weekdays[]
  monthlyOccurenceType: MonthlyOccurenceType
  monthlyDays: number[]
  monthlyOccurenceWeeks: number[]
  monthlyOccurenceWeekDays: Weekdays[]
}

export interface WebinarEditFormValue {
  name: string | undefined
  timezone: string
  endDate: string
  webinarEndTime: string
  endTime: string
  recurring: boolean
  recurringSettings: RecurringSettings
}

export interface WebinarCreateFormValue {
  name: string
  formId: string
  formName: string
  videoUrl: string
  videoName: string
  videoId: string
  templateName: number
  timezone: string
  endDate: string
  endTime: string
  recurring: boolean
  webinarEndTime?: string
  recurringSettings?: RecurringSettings
}

export function useWebinarHelper<
  T extends WebinarEditFormValue | WebinarCreateFormValue
>(formValue: Ref<T>) {
  const t = useVueI18n()

  const recurringFrequencyOptions = [
    { label: t('webinar.daily'), value: WebinarFrequency.DAILY },
    { label: t('webinar.weekly'), value: WebinarFrequency.WEEKLY },
    { label: t('webinar.monthly'), value: WebinarFrequency.MONTHLY },
    { label: t('webinar.noFixedTime'), value: WebinarFrequency.NO_FIXED_TIME },
  ]

  const monthlyOccurenceOptions = computed(() => {
    return Array.from({ length: 31 }, (_, i) => i + 1).map(day => ({
      label: day.toString(),
      value: day,
    }))
  })

  const weekdayOptions = [
    { label: t('webinar.sunday'), value: Weekdays.SUNDAY },
    { label: t('webinar.monday'), value: Weekdays.MONDAY },
    { label: t('webinar.tuesday'), value: Weekdays.TUESDAY },
    { label: t('webinar.wednesday'), value: Weekdays.WEDNESDAY },
    { label: t('webinar.thursday'), value: Weekdays.THURSDAY },
    { label: t('webinar.friday'), value: Weekdays.FRIDAY },
    { label: t('webinar.saturday'), value: Weekdays.SATURDAY },
  ]

  const monthlyOccurenceWeekOptions = [
    { label: t('webinar.first'), value: 1 },
    { label: t('webinar.second'), value: 2 },
    { label: t('webinar.third'), value: 3 },
    { label: t('webinar.fourth'), value: 4 },
    { label: t('webinar.last'), value: -1 },
  ]

  const repeatOptions = computed(() => {
    const recurringSettings = formValue.value.recurringSettings
    if (recurringSettings?.frequency === WebinarFrequency.WEEKLY) {
      return Array.from({ length: 50 }, (_, i) => i + 1).map(week => ({
        label: week.toString(),
        value: week,
      }))
    }
    if (recurringSettings?.frequency === WebinarFrequency.MONTHLY) {
      return Array.from({ length: 10 }, (_, i) => i + 1).map(month => ({
        label: month.toString(),
        value: month,
      }))
    }
    return []
  })

  const convertTo24Hour = (time12h: string): string => {
    return moment(time12h, 'h:mm A').format('HH:mm')
  }

  const formatDateTime = (date: string, time: string): string => {
    if (!date || !time) return ''
    const dateStr = moment(date).format('YYYY-MM-DD')
    const timeStr = convertTo24Hour(time)
    return moment(`${dateStr} ${timeStr}`, 'YYYY-MM-DD HH:mm').format(
      'YYYY-MM-DDTHH:mm:ssZ'
    )
  }

  const isPastDate = (timestamp: number): boolean => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return new Date(timestamp) < today
  }

  const canEditEndDateTime = computed(() => {
    if (formValue.value.recurring) {
      return true
    }

    if (formValue.value.endDate && formValue.value.endTime) {
      const endDate = moment(formValue.value.endDate).format('YYYY-MM-DD')
      const endTime = moment(formValue.value.endTime, 'HH:mm').format('HH:mm')
      const endDateTime = moment(`${endDate} ${endTime}`, 'YYYY-MM-DD HH:mm')
      const now = moment()
      return endDateTime.isAfter(now)
    }

    return true
  })

  const isEndDateDisabled = (timestamp: number) => {
    if (isPastDate(timestamp)) return true
    if (
      formValue.value.recurringSettings?.endType === EndType.BY &&
      maxEndDateValue.value
    ) {
      const tz = formValue.value.timezone || 'UTC'
      const formattedDate = getTimezoneFormattedDate(
        moment(timestamp).format('YYYY-MM-DD'),
        formValue.value.endTime
      )
      const candidate = moment(formattedDate).tz(tz).utc()
      const max = moment.utc(maxEndDateValue.value)
      // Compare the dates in UTC
      return candidate.startOf('day').isAfter(max.startOf('day'))
    }
    return false
  }

  const dateValue = computed({
    get: () =>
      formValue.value.endDate
        ? moment(formValue.value.endDate).valueOf()
        : null,
    set: (value: any) => {
      if (value) {
        const dateStr = moment(value).format('YYYY-MM-DD')
        if (formValue.value.endTime) {
          formValue.value.endDate = formatDateTime(
            dateStr,
            formValue.value.endTime
          )
        } else {
          formValue.value.endDate = `${dateStr}T00:00:00Z`
        }
      } else {
        formValue.value.endDate = ''
      }
    },
  })

  const endDateValue = computed({
    get: () =>
      formValue.value.recurringSettings.endDate
        ? moment(formValue.value.recurringSettings.endDate).valueOf()
        : null,
    set: (value: any) => {
      if (value) {
        const dateStr = moment(value).format('YYYY-MM-DD')
        formValue.value.recurringSettings.endDate = `${dateStr}T00:00:00Z`
      } else {
        formValue.value.recurringSettings.endDate = ''
      }
    },
  })

  const endTimeValue = computed({
    get: () => {
      if (!formValue.value.endTime) return null
      const today = moment().format('YYYY-MM-DD')
      const timeStr = formValue.value.endTime
      return moment(`${today} ${timeStr}`, 'YYYY-MM-DD HH:mm').valueOf()
    },
    set: (value: any) => {
      if (value) {
        const timeString = moment(value).format('h:mm A')
        formValue.value.endTime = convertTo24Hour(timeString)
        if (formValue.value.endDate) {
          const dateStr = moment(formValue.value.endDate).format('YYYY-MM-DD')
          formValue.value.endDate = formatDateTime(dateStr, timeString)
        }
      } else {
        formValue.value.endTime = ''
      }
    },
  })

  const webinarEndTimeValue = computed({
    get: () => {
      if (!formValue.value.webinarEndTime) return null
      const today = moment().format('YYYY-MM-DD')
      const timeStr = formValue.value.webinarEndTime
      return moment(`${today} ${timeStr}`, 'YYYY-MM-DD HH:mm').valueOf()
    },
    set: (value: any) => {
      if (value) {
        const timeString = moment(value).format('h:mm A')
        formValue.value.webinarEndTime = convertTo24Hour(timeString)
      }
    },
  })

  const monthlyOccurenceWeekDayValue = computed({
    get: () => {
      return formValue.value.recurringSettings.monthlyOccurenceWeekDays?.[0]
    },
    set: (value: Weekdays) => {
      formValue.value.recurringSettings.monthlyOccurenceWeekDays = [value]
    },
  })

  const monthlyOccurenceWeekValue = computed({
    get: () => {
      return formValue.value.recurringSettings.monthlyOccurenceWeeks?.[0]
    },
    set: (value: number) => {
      formValue.value.recurringSettings.monthlyOccurenceWeeks = [value]
    },
  })

  const monthlyOccurenceDayValue = computed({
    get: () => {
      return formValue.value.recurringSettings.monthlyDays?.[0]
    },
    set: (value: number) => {
      formValue.value.recurringSettings.monthlyDays = [value]
    },
  })

  const maxEndDate = ref<Date | null>(null)

  const maxEndDateValue = computed({
    get: () => {
      return maxEndDate.value ? moment(maxEndDate.value).valueOf() : null
    },
    set: (value: any) => {
      maxEndDate.value = value
    },
  })

  const getRecurringText = async (
    recurringSettings: RecurringSettings,
    endDate: string,
    locationId: string
  ): Promise<string> => {
    const frequency = recurringSettings.frequency
    if (frequency === WebinarFrequency.NO_FIXED_TIME) {
      return t('webinar.meetAnyTime')
    }

    const rRule = {
      recurringSettings: {
        ...recurringSettings,
      },
    }

    setRecurringSettings(rRule)

    const { data } = await FunnelServices.getRRuleText({
      rrule: rRule.recurringSettings,
      startDate: endDate,
      locationId,
    })
    const rruleText = data.rruleText
    return capitalize(toLower(rruleText.replace('time', 'occurrence')))
  }

  const getRepeatText = (frequency: WebinarFrequency): string => {
    switch (frequency) {
      case WebinarFrequency.NO_FIXED_TIME:
        return t('webinar.meetAnyTime')
      case WebinarFrequency.DAILY:
        return t('webinar.every') + ' ' + t('webinar.day') + ''
      case WebinarFrequency.WEEKLY:
        return t('webinar.every') + ' ' + t('webinar.week') + 's'
      case WebinarFrequency.MONTHLY:
        return t('webinar.months')
      default:
        return t('webinar.days')
    }
  }

  const getMaxEndDate = async (
    rrule: RRuleParams,
    startDate: string,
    locationId: string
  ) => {
    try {
      const rrulePayload = {
        recurringSettings: {
          ...rrule,
        },
      }
      setRecurringSettings(rrulePayload)
      if (rrulePayload.recurringSettings.endDate) {
        delete rrulePayload.recurringSettings.endDate
      }
      const { data } = await FunnelServices.getMaxEndDate({
        rrule: rrulePayload.recurringSettings,
        startDate,
        locationId,
      })
      return data
    } catch (error) {
      console.error(error)
      return null
    }
  }

  const getTimezoneFormattedDate = (date: string, time?: string) => {
    const dateStr = moment(date).format('YYYY-MM-DD')
    return moment
      .tz(
        `${dateStr} ${time || '00:00'}`,
        'YYYY-MM-DD HH:mm',
        formValue.value.timezone
      )
      .utc()
      .format()
  }

  const defaultRecurringSettings = computed(() => ({
    frequency: formValue.value.recurringSettings.frequency,
    repeat: null,
    endDate: null,
    occurrences: null,
    weeklyDays: [],
    monthlyDays: [],
    monthlyOccurenceWeeks: [],
    monthlyOccurenceWeekDays: [],
  }))

  const setRecurringSettings = (payload: UpdateWebinarProperties) => {
    if (formValue.value.recurring) {
      if (
        payload.recurringSettings.frequency !== WebinarFrequency.NO_FIXED_TIME
      ) {
        payload.endDate = getTimezoneFormattedDate(
          formValue.value.endDate,
          formValue.value.endTime
        )
        payload.endTime = formValue.value.endTime
        payload.webinarEndTime = formValue.value.webinarEndTime

        if (formValue.value.recurringSettings.endType === EndType.BY) {
          if (formValue.value.recurringSettings.endDate) {
            payload.recurringSettings.endDate = getTimezoneFormattedDate(
              formValue.value.recurringSettings.endDate,
              formValue.value.endTime
            )
          }
          delete payload.recurringSettings.occurrences
        } else {
          payload.recurringSettings.occurrences =
            formValue.value.recurringSettings.occurrences
          delete payload.recurringSettings.endDate
        }

        if (
          formValue.value.recurringSettings.frequency === WebinarFrequency.DAILY
        ) {
          payload.recurringSettings.repeat = 1
        } else {
          payload.recurringSettings.repeat =
            formValue.value.recurringSettings.repeat
        }

        if (
          formValue.value.recurringSettings.frequency ===
          WebinarFrequency.WEEKLY
        ) {
          payload.recurringSettings.weeklyDays =
            formValue.value.recurringSettings.weeklyDays
        } else if (
          formValue.value.recurringSettings.frequency ===
          WebinarFrequency.MONTHLY
        ) {
          payload.recurringSettings.monthlyOccurenceType =
            formValue.value.recurringSettings.monthlyOccurenceType
          if (
            formValue.value.recurringSettings.monthlyOccurenceType ===
            MonthlyOccurenceType.DAY
          ) {
            payload.recurringSettings.monthlyDays =
              formValue.value.recurringSettings.monthlyDays
          } else if (
            formValue.value.recurringSettings.monthlyOccurenceType ===
            MonthlyOccurenceType.CUSTOM
          ) {
            payload.recurringSettings.monthlyOccurenceWeeks =
              formValue.value.recurringSettings.monthlyOccurenceWeeks
            payload.recurringSettings.monthlyOccurenceWeekDays =
              formValue.value.recurringSettings.monthlyOccurenceWeekDays
          }
        }
      }
    } else {
      payload.recurringSettings = {}
    }
  }

  const getSanitizedUpdateWebinarProperties = (): UpdateWebinarProperties => {
    const formPayload = formValue.value as WebinarEditFormValue
    const payload: UpdateWebinarProperties = {
      timezone: formPayload.timezone,
      endDate: formPayload.endDate,
      endTime: formPayload.endTime,
      webinarEndTime: null,
      recurring: formPayload.recurring,
      recurringSettings: defaultRecurringSettings.value,
    }
    setRecurringSettings(payload)
    return payload
  }

  const getSanitizedCreateWebinarProperties = (
    webinarType: WebinarType
  ): CreateWebinarProperties => {
    const formPayload = formValue.value as WebinarCreateFormValue
    const payload: CreateWebinarProperties = {
      timezone: formPayload.timezone,
      endDate: formPayload.endDate,
      endTime: formPayload.endTime,
      webinarEndTime: formPayload.webinarEndTime,
      recurring: formPayload.recurring,
      recurringSettings: defaultRecurringSettings.value,
      webinarType: webinarType,
      formId: formPayload.formId,
      formName: formPayload.formName,
      videoUrl: formPayload.videoUrl,
      videoName: formPayload.videoName,
      videoId: formPayload.videoId,
      templateName: formPayload.templateName,
    }
    delete (payload as any).name
    setRecurringSettings(payload)
    return payload
  }

  const isRecurringOccurrencesZero = (recurringText: string): boolean => {
    if (recurringText) {
      return recurringText.split(', ')?.pop()?.split(' ')?.[0] === '0'
    }
    return false
  }

  return {
    recurringFrequencyOptions,
    monthlyOccurenceOptions,
    weekdayOptions,
    monthlyOccurenceWeekOptions,
    repeatOptions,
    convertTo24Hour,
    formatDateTime,
    canEditEndDateTime,
    isEndDateDisabled,
    dateValue,
    endDateValue,
    endTimeValue,
    webinarEndTimeValue,
    getRecurringText,
    isRecurringOccurrencesZero,
    getRepeatText,
    monthlyOccurenceWeekDayValue,
    monthlyOccurenceWeekValue,
    monthlyOccurenceDayValue,
    getMaxEndDate,
    maxEndDateValue,
    getSanitizedUpdateWebinarProperties,
    getSanitizedCreateWebinarProperties,
    getTimezoneFormattedDate,
    isPastDate,
  }
}
