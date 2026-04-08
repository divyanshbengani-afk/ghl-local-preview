<script setup lang="ts">
  import { useVueI18n } from '@/plugin/vue-i18n'
  import { EventService } from '@/service/EventService'
  import { Funnel, FunnelServices } from '@/service/FunnelService'
  import { ALLOWED_EVENT_LIST, getEventMappingLabel, EventResponse, LEVEL, PROVIDER } from '@/types/Events'
  import { HelpCircleIcon } from '@gohighlevel/ghl-icons/24/outline'
  import {
    UICheckbox,
    UICheckboxGroup,
    UIForm,
    UIFormItem,
    UIInput,
    UIModal,
    UIModalContent,
    UIModalFooter,
    UIModalHeader,
    UIRadio,
    UIRadioGroup,
    UISelect,
    UITooltip,
  } from '@gohighlevel/ghl-ui'
  import { computed, onMounted, ref, watch } from 'vue'

  const props = defineProps<{
    showModal: boolean
    funnelDetails: Funnel
    selectedRowDetails?: EventResponse
  }>()

  const emit = defineEmits<{
    (e: 'success'): void
    (e: 'closeModal'): void
    (e: 'clearFunnelCache'): void
  }>()

  const t = useVueI18n()
  const eventMappingLabel = computed(() => getEventMappingLabel(t))
  const formValue = ref({
    pixelId: '',
    level: props.funnelDetails.type === 'funnel' ? LEVEL.FUNNEL : LEVEL.WEBSITE,
    pageIds: [],
    accessToken: '',
    conversionEnabled: true,
    events: [ALLOWED_EVENT_LIST.PAGE_VIEW] as ALLOWED_EVENT_LIST[],
  })

  const formRef = ref()
  const isLoading = ref(false)
  const funnelPagesList = ref<{ label: string; value: string }[]>([])
  const hiddenEvents = ref<ALLOWED_EVENT_LIST[]>([])

  // ORDER_FORM is a legacy event type tracked server-side by ecommerce.
  // It should not be user-selectable but must be preserved for existing records.
  const selectableEvents = computed(() =>
    Object.values(ALLOWED_EVENT_LIST).filter((e): e is ALLOWED_EVENT_LIST => e !== ALLOWED_EVENT_LIST.ORDER_FORM)
  )

  const rules = computed(() => ({
    pixelId: {
      required: true,
      trigger: 'blur',
      asyncValidator(_, value: string) {
        if (!value.trim()) {
          return Promise.reject(t('event.pixelIdRequiredValidation'))
        }
        // Check if the Pixel ID is a string of numbers
        if (!/^\d+$/.test(value)) {
          return Promise.reject(t('event.invalidPixelIdFormat'))
        }
        return Promise.resolve(value)
      },
    },
    level: { required: true, trigger: ['focus', 'input'] },
    pageIds: {
      type: 'array',
      trigger: 'blur',
      required: formValue.value.level === LEVEL.PAGES,
      message: t('event.pagesRequiredValidation'),
    },
    conversionEnabled: {
      type: 'boolean',
      required: true,
      trigger: ['focus', 'input'],
    },
    accessToken: {
      trigger: 'blur',
      required: formValue.value.conversionEnabled,
      asyncValidator(_, value: string) {
        // Skip validation when conversion API is disabled — the field is hidden
        // but the regex rejects empty strings, silently blocking form submission.
        if (!formValue.value.conversionEnabled) {
          return Promise.resolve(value)
        }
        if (!value.trim()) {
          return Promise.reject(t('event.accessTokenRequiredValidation'))
        }
        if (!/^[a-zA-Z0-9]+$/.test(value)) {
          return Promise.reject(t('event.invalidAccessTokenFormat'))
        }
        return Promise.resolve(value)
      },
    },
    events: {
      type: 'array',
      required: true,
      message: t('event.eventsRequiredValidation'),
      trigger: 'blur',
    },
  }))

  const addEditEvent = async () => {
    try {
      isLoading.value = true
      await formRef.value?.getForm()?.validate()
      const allEvents = [...formValue.value.events, ...hiddenEvents.value]
      if (props.selectedRowDetails) {
        await EventService.updateEvent(props.selectedRowDetails._id, {
          conversionEnabled: formValue.value.conversionEnabled,
          type: props.funnelDetails.type,
          accessToken: formValue.value.conversionEnabled ? formValue.value.accessToken : '',
          level: formValue.value.level,
          pageIds: formValue.value.level === LEVEL.PAGES ? formValue.value.pageIds : [],
          pixelId: formValue.value.pixelId,
          events: allEvents,
        })
      } else {
        await EventService.createEvent({
          funnelId: props.funnelDetails._id,
          type: props.funnelDetails.type,
          locationId: props.funnelDetails.locationId,
          conversionEnabled: formValue.value.conversionEnabled,
          accessToken: formValue.value.conversionEnabled ? formValue.value.accessToken : undefined,
          level: formValue.value.level,
          pageIds: formValue.value.level === LEVEL.PAGES ? formValue.value.pageIds : undefined,
          pixelId: formValue.value.pixelId,
          events: allEvents,
          provider: PROVIDER.FACEBOOK,
        })
      }
      emit('clearFunnelCache')
      emit('success')
      emit('closeModal')
    } catch (error) {
      console.error(error)
    } finally {
      isLoading.value = false
    }
  }

  const fetchPages = async () => {
    try {
      const { data: pages } = await FunnelServices.getFunnelPages({
        funnelId: props.funnelDetails._id,
        locationId: props.funnelDetails.locationId,
      })
      funnelPagesList.value =
        pages?.reduce((acc, cur) => {
          if (!cur.deleted) {
            acc.push({ label: cur.name, value: cur._id })
          }
          return acc
        }, []) ?? []
    } catch (error) {
      console.error('Error while fetching pages', error)
    }
  }

  watch(
    () => props.showModal,
    () => {
      const defaultLevel = props.funnelDetails.type === 'funnel' ? LEVEL.FUNNEL : LEVEL.WEBSITE
      const existingEvents = props.selectedRowDetails?.events ?? [ALLOWED_EVENT_LIST.PAGE_VIEW]
      hiddenEvents.value = existingEvents.filter(e => !selectableEvents.value.includes(e))
      formValue.value = {
        pixelId: props.selectedRowDetails?.pixelId ?? '',
        level: props.selectedRowDetails?.level ?? defaultLevel,
        pageIds: props.selectedRowDetails?.pageIds ?? [],
        accessToken: props.selectedRowDetails?.accessToken ?? '',
        conversionEnabled: props.selectedRowDetails?.conversionEnabled ?? true,
        events: existingEvents.filter(e => selectableEvents.value.includes(e)),
      }
    }
  )

  onMounted(fetchPages)
</script>

<template>
  <UIModal :show="showModal" id="modal">
    <template #header>
      <UIModalHeader
        id="modal-header"
        type="primary"
        :title="selectedRowDetails ? t('event.editEvent') : t('event.addEvent')"
        :description="t('event.eventFormDescription')"
        @close="$emit('closeModal')"
      ></UIModalHeader>
    </template>
    <UIModalContent>
      <UIForm id="event-form" :rules="rules" :model="formValue" ref="formRef">
        <UIFormItem :label="t('event.pixelId')" path="pixelId">
          <UIInput id="pixel-id" v-model="formValue.pixelId" :placeholder="t('event.pixelIdPlaceholder')">
            <template #suffix>
              <UITooltip placement="left-start">
                <template #trigger><HelpCircleIcon class="w-4 h-4 text-gray-400" /></template>
                {{ t('event.whereToFindPixelId') }}
                <a
                  href="https://help.leadconnectorhq.com/support/solutions/articles/155000002483-understanding-pixel-id-for-your-funnel-website-event-tracking"
                  target="_blank"
                >
                  {{ t('event.clickHere') }}
                </a>
              </UITooltip>
            </template>
          </UIInput>
        </UIFormItem>
        <UIFormItem :label="t('event.level')" path="level">
          <UIRadioGroup id="event-level" v-model:value="formValue.level">
            <UIRadio
              id="event-level-funnel"
              :label="funnelDetails?.type === 'funnel' ? t('common.funnel') : t('common.website')"
              :value="funnelDetails.type"
            />
            <UIRadio id="event-level-page" :label="t('event.pages')" value="pages" />
          </UIRadioGroup>
        </UIFormItem>
        <Transition name="fade">
          <UIFormItem :label="t('event.selectPages')" path="pageIds" v-if="formValue.level === LEVEL.PAGES">
            <UISelect
              id="page-ids"
              v-model:value="formValue.pageIds"
              :placeholder="t('event.selectPages')"
              multiple
              :options="funnelPagesList"
            />
          </UIFormItem>
        </Transition>
        <UIFormItem
          :label="t('event.conversionEnabled')"
          path="conversionEnabled"
          :tooltip="{
            text: `${t('event.conversionApiInfo')}`,
          }"
        >
          <UIRadioGroup id="client-side" v-model:value="formValue.conversionEnabled">
            <UIRadio id="client-side-allow" :label="t('event.send')" :value="true" />
            <UIRadio id="client-side-disallow" :label="t('event.doNotSend')" :value="false" />
          </UIRadioGroup>
        </UIFormItem>
        <Transition name="fade">
          <UIFormItem :label="t('event.accessToken')" path="accessToken" v-if="formValue.conversionEnabled">
            <UIInput id="access-token" v-model="formValue.accessToken" :placeholder="t('event.accessToken')">
              <template #suffix>
                <UITooltip placement="left-start">
                  <template #trigger><HelpCircleIcon class="w-4 h-4 text-gray-400" /></template>
                  {{ t('event.whereToFindAccessToken') }}
                  <a
                    href="https://help.leadconnectorhq.com/support/solutions/articles/155000002485-configuring-conversion-api-events"
                    target="_blank"
                  >
                    {{ t('event.clickHere') }}
                  </a>
                </UITooltip>
              </template>
            </UIInput>
          </UIFormItem>
        </Transition>
        <UIFormItem :label="t('event.chooseEvents')" path="events">
          <UICheckboxGroup v-model:value="formValue.events">
            <div class="grid gap-2">
              <UICheckbox
                v-for="event in selectableEvents"
                :key="event"
                :id="`event-${event}`"
                :value="event"
                :label="eventMappingLabel[event]"
              />
            </div>
          </UICheckboxGroup>
        </UIFormItem>
      </UIForm>
    </UIModalContent>
    <template #footer>
      <UIModalFooter
        :positive-text="t('common.save')"
        :negativeText="t('common.cancel')"
        :loading="isLoading"
        @negative-click="$emit('closeModal')"
        @positive-click="addEditEvent"
        id="modal-footer"
        type="primary"
      />
    </template>
  </UIModal>
</template>

<style scoped>
  .fade-enter-active,
  .fade-leave-active {
    transition: opacity 0.4s;
  }
  .fade-enter,
  .fade-leave-to {
    opacity: 0;
  }
</style>
