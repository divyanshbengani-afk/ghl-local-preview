<script name="RedirectAddEditModal" setup lang="ts">
import { useEvent } from '@/composition/useEvent'
import { useVueI18n } from '@/plugin/vue-i18n'
import { usePathScope } from '@/composition/usePathScope'
import { useRedirectForm } from '@/composition/useRedirectForm'
import { useRedirectPreview } from '@/composition/useRedirectPreview'
import { useRedirectValidation } from '@/composition/useRedirectValidation'
import {
  DomainResponse,
  Funnel,
  FunnelServices,
  RedirectResponse,
} from '@/service/FunnelService'
import { REDIRECT_ACTION_TYPE, REDIRECT_PATH_TYPE } from '@/types'
import { ChevronRightDoubleIcon } from '@gohighlevel/ghl-icons/24/outline'
import {
  UIAlert,
  UIForm,
  UIFormItem,
  UIInput,
  UIModal,
  UIModalContent,
  UIModalFooter,
  UIModalHeader,
  UIRadio,
  UISelect,
  UITextSmMedium,
} from '@gohighlevel/ghl-ui'
import { computed, h, ref, watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import { FormInst } from 'naive-ui/es/form'

const props = defineProps<{
  showModal: boolean
  availableDomains: DomainResponse[]
  allDomains: DomainResponse[]
  allFunnels: Array<{ label: string; value: string }>
  allWebsite: Array<{ label: string; value: string }>
  funnelsListForMapping: Funnel[]
  websiteListForMapping: Funnel[]
  redirectDetails?: RedirectResponse
  allStepsMapped: Record<
    string,
    {
      funnelId: string
      funnelName: string
      stepId: string
      stepName: string
    }
  >
}>()

const emit = defineEmits<{
  (e: 'update:showModal', payload: boolean): void
  (e: 'success'): void
}>()

const route = useRoute()
const locationId = (route?.params?.location_id as string) ?? ''
const t = useVueI18n()
const { sendNotification, delay } = useEvent()
const formRef = ref<{ getForm: () => FormInst } | null>()
const formValue = ref<{
  domain: string | null
  path: string
  redirectType: REDIRECT_ACTION_TYPE | null
  funnel: string | null
  step: string | null
  targetUrl: string | null
  targetDomain: string | null
}>({
  domain: null,
  path: '',
  redirectType: null,
  funnel: null,
  step: null,
  targetUrl: '',
  targetDomain: null,
})
const processing = ref(false)

const domainOptions = computed(() => {
  const domains = props.redirectDetails
    ? props.allDomains
    : props.availableDomains
  return domains.map(data => ({ label: data.url, value: data.id }))
})

// Use composables
const { pathScope, onPathScopeChange, pathDisplayValue, onPathInputUpdate } =
  usePathScope(formValue, formRef)

const allDomainsForValidation = computed(() =>
  props.redirectDetails ? props.allDomains : props.availableDomains
)

const redirectDetailsRef = computed(() => props.redirectDetails)

const { rules } = useRedirectValidation(
  formValue,
  pathScope,
  allDomainsForValidation,
  redirectDetailsRef,
  locationId
)
const targetDomainOptions = computed(() =>
  props.availableDomains.reduce((acc, cur) => {
    if (cur.id !== formValue.value?.domain) {
      acc.push({ label: cur.url, value: cur.id })
    }
    return acc
  }, [])
)

const {
  previewDomain,
  previewPath,
  shouldShowTargetPreview,
  targetPreviewDomain,
  targetPreviewUrl,
} = useRedirectPreview(
  formValue,
  pathScope,
  domainOptions,
  props.funnelsListForMapping,
  props.websiteListForMapping,
  targetDomainOptions
)
const { redirectTypeOptions, resetForm, onChangeRedirectType, stepOptions } =
  useRedirectForm(
    formValue,
    formRef,
    props.funnelsListForMapping,
    props.websiteListForMapping,
    pathScope
  )

const shouldDisableButton = computed(() => {
  /*
  If type is 'All' & Selected domain is not defaultDomain in this location
  Disable button because only owner location is allowed to set '*' redirects
  */
  if (formValue.value.redirectType !== REDIRECT_ACTION_TYPE.ALL) return false
  const domain = props.availableDomains.find(
    domain => domain.id === formValue.value.domain
  )
  return domain?.defaultDomain !== true
})

const submitCallback = async () => {
  try {
    processing.value = true
    await formRef.value?.getForm()?.validate()
    const domain = props.allDomains.find(
      domain => domain.id === formValue.value.domain
    )?.url
    let target =
      formValue.value.redirectType === REDIRECT_ACTION_TYPE.URL
        ? formValue.value.targetUrl
        : formValue.value.step

    /*
    If redirect type is all ('*' redirect)
    */
    if (
      formValue.value.targetDomain &&
      formValue.value.redirectType === REDIRECT_ACTION_TYPE.ALL
    ) {
      target = targetDomainOptions.value.find(
        domain => domain.value === formValue.value.targetDomain
      )?.label
    }

    // When entire domain is selected (path = '*'), action should always be 'all'
    const action =
      formValue.value.path === '*'
        ? REDIRECT_ACTION_TYPE.ALL
        : formValue.value.redirectType

    if (props.redirectDetails) {
      await FunnelServices.updateRedirect(props.redirectDetails._id, {
        action,
        target,
        locationId,
      })
    } else {
      await FunnelServices.createRedirect({
        domain,
        path: formValue.value.path,
        action,
        locationId,
        type: 'redirect',
        target,
      })
    }
    await delay(4000)
    sendNotification({
      type: 'success',
      title: props.redirectDetails
        ? t('redirectUpdated')
        : t('redirectCreated'),
      description: `${domain}${formValue.value.path} ${
        props.redirectDetails ? t('hasBeenUpdated') : t('hasBeenCreated')
      }`,
    })
    emit('success')
    hideModal()
  } catch (err) {
    console.error(err)
  } finally {
    processing.value = false
  }
}

const funnelWebsiteInfoTooltip = {
  text: () =>
    h(
      'b',
      { class: 'w-48 block' },
      {
        default: () =>
          formValue.value.redirectType === REDIRECT_ACTION_TYPE.FUNNEL
            ? t('funnelHelpInfo')
            : t('websiteHelpInfo'),
      }
    ),
}

const hideModal = () => {
  emit('update:showModal', false)
}

watchEffect(() => {
  resetForm()
  formValue.value.domain = props.redirectDetails?.domain
    ? domainOptions.value.find(
        domain => domain.label === props.redirectDetails.domain
      )?.value ?? null
    : null

  // Initialize path - use redirectDetails path if editing
  const initialPath = props.redirectDetails?.path
  formValue.value.path = initialPath

  let redirectType = props.redirectDetails?.action ?? null
  if (
    props.redirectDetails?.action === REDIRECT_ACTION_TYPE.ALL &&
    props.redirectDetails?.path === '*'
  ) {
    const isExistingDomain = props.availableDomains?.some(
      domain => domain.url === props.redirectDetails?.target
    )
    if (!isExistingDomain && props.redirectDetails?.target) {
      // Target is a custom URL, not an existing domain
      redirectType = REDIRECT_ACTION_TYPE.URL
    }
  }
  formValue.value.redirectType = redirectType

  formValue.value.targetUrl = props.redirectDetails?.target ?? ''
  formValue.value.targetDomain = props.redirectDetails?.target
    ? targetDomainOptions.value?.find(
        domain => domain.label === props.redirectDetails?.target
      )?.value ?? null
    : null
  if (props.redirectDetails?.target) {
    formValue.value.funnel =
      props.allStepsMapped?.[props?.redirectDetails?.target]?.funnelId ?? null
    formValue.value.step =
      props.allStepsMapped?.[props?.redirectDetails?.target]?.stepId ?? null
  }
})
</script>

<template>
  <UIModal
    :show="showModal"
    id="modal"
    data-testid="redirect-modal"
    role="dialog"
    aria-labelledby="modal-title"
    aria-modal="true"
    :width="912"
    className="redirect-ui-modal"
    >
    <template #header>
      <UIModalHeader
        type="primary"
        :title="props.redirectDetails ? t('editRedirect') : t('addRedirect')"
        :description="t('redirectModalDescriptions')"
        @close="hideModal"
        id="modal-title"
        data-testid="redirect-modal-header"
        role="heading"
        aria-level="2"
      />
    </template>
    <UIModalContent>
      <UIForm
        class="h-auto"
        :model="formValue"
        :rules="rules"
        ref="formRef"
        id="modal-form"
        data-testid="redirect-form"
        role="form"
        :aria-label="t('aria.redirectForm')"
      >
        <div
          class="grid gap-6"
          style="grid-template-columns: 1fr max-content 1fr"
        >
          <!-- Source Section -->
          <div class="flex flex-col gap-4 justify-between">
            <div class="flex flex-col gap-4 h-[354px]">
              <!-- Source Title -->
              <div class="flex justify-center bg-gray-50 rounded-lg px-3 py-2">
                <UITextSmMedium class="!font-semibold text-gray-700">{{
                  t('source')
                }}</UITextSmMedium>
              </div>

              <!-- Source Select -->
              <UIFormItem
                class="!text-gray-700"
                :label="t('redirectFrom')"
                path="domain"
              >
                <UISelect
                  class="!text-gray-900 !text-[16px] !font-medium"
                  filterable
                  v-model:value="formValue.domain"
                  :placeholder="t('selectDomain')"
                  :clearable="true"
                  id="domain"
                  data-testid="domain-select"
                  @change="resetForm('domain')"
                  :disabled="Boolean(props.redirectDetails?.domain)"
                  :options="domainOptions"
                  aria-required="true"
                  :aria-label="t('domain')"
                ></UISelect>
              </UIFormItem>

              <!-- Entire domain or specific path -->
              <div class="flex flex-col gap-2" v-if="formValue.domain">
                <UITextSmMedium class="text-gray-700">{{
                  t('sourceHelpInfo')
                }}</UITextSmMedium>
                <div class="flex gap-3">
                  <label
                    class="flex items-center gap-2 px-[16px] py-2.5 rounded-[40px] border-2 transition-all"
                    :class="[
                      pathScope === REDIRECT_PATH_TYPE.SPECIFIC
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 bg-white',
                      props.redirectDetails
                        ? 'cursor-not-allowed opacity-60'
                        : 'cursor-pointer',
                    ]"
                    :for="'redirect-path-specific'"
                    @click="
                      !props.redirectDetails &&
                        onPathScopeChange(REDIRECT_PATH_TYPE.SPECIFIC)
                    "
                  >
                    <UIRadio
                      :id="'redirect-path-specific'"
                      :checked="pathScope === REDIRECT_PATH_TYPE.SPECIFIC"
                      :value="REDIRECT_PATH_TYPE.SPECIFIC"
                      name="path-scope"
                      :disabled="Boolean(props.redirectDetails)"
                    />
                    <UITextSmMedium
                      :class="
                        pathScope === REDIRECT_PATH_TYPE.SPECIFIC
                          ? 'text-gray-900'
                          : 'text-gray-600'
                      "
                    >
                      {{ t('specificPath') }}
                    </UITextSmMedium>
                  </label>
                  <label
                    class="flex items-center gap-2 px-[16px] py-2.5 rounded-[40px] border-2 transition-all"
                    :class="[
                      pathScope === REDIRECT_PATH_TYPE.ENTIRE
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 bg-white',
                      props.redirectDetails
                        ? 'cursor-not-allowed opacity-60'
                        : 'cursor-pointer',
                    ]"
                    :for="'redirect-path-entire'"
                    @click="
                      !props.redirectDetails &&
                        onPathScopeChange(REDIRECT_PATH_TYPE.ENTIRE)
                    "
                  >
                    <UIRadio
                      :id="'redirect-path-entire'"
                      :checked="pathScope === REDIRECT_PATH_TYPE.ENTIRE"
                      :value="REDIRECT_PATH_TYPE.ENTIRE"
                      name="path-scope"
                      :disabled="Boolean(props.redirectDetails)"
                    />
                    <UITextSmMedium
                      :class="
                        pathScope === REDIRECT_PATH_TYPE.ENTIRE
                          ? 'text-gray-900'
                          : 'text-gray-600'
                      "
                    >
                      {{ t('entireDomain') }} (/*)
                    </UITextSmMedium>
                  </label>
                </div>
              </div>

              <!-- Path Input -->
              <UIFormItem
                class="pt-[14px] !text-gray-700"
                :label="t('path')"
                path="path"
                v-if="
                  formValue.domain && pathScope === REDIRECT_PATH_TYPE.SPECIFIC
                "
              >
                <UIInput
                  :value="pathDisplayValue"
                  @update:value="onPathInputUpdate"
                  :disabled="Boolean(props.redirectDetails?.path)"
                  id="path"
                  data-testid="path-input"
                  :placeholder="t('pathPlaceholder')"
                  aria-required="true"
                  :aria-label="t('path')"
                >
                  <template #prefix>
                    <span class="text-gray-700 path-prefix">/</span>
                  </template>
                </UIInput>
              </UIFormItem>

              <UIAlert
                id="owner-error-alert"
                data-testid="owner-error-alert"
                type="error"
                class="mt-6"
                v-if="
                  shouldDisableButton && !Boolean(props.redirectDetails?.domain)
                "
                aria-live="assertive"
                role="alert"
              >
                <template #title>{{ t('alert') }}</template>
                <template #content>{{ t('errors.ownerError') }}</template>
              </UIAlert>
            </div>

            <!-- Preview Section -->
            <div class="flex flex-col gap-2" v-if="formValue.domain">
              <UITextSmMedium class="text-gray-700">{{
                t('preview') + ':'
              }}</UITextSmMedium>
              <div
                class="flex items-center flex-wrap gap-1 p-3 bg-gray-50 rounded-lg"
              >
                <UITextSmMedium class="text-gray-700 whitespace-nowrap"
                  >{{ previewDomain }}/</UITextSmMedium
                >
                <UITextSmMedium
                  class="px-2 bg-white text-gray-900 rounded"
                >
                  {{ previewPath }}
                </UITextSmMedium>
              </div>
            </div>
          </div>

          <!-- Divider with Arrow -->
          <div class="flex flex-col items-center max-w-[16px] gap-4">
            <div class="w-px relative h-[182px] bg-gray-100"></div>
            <div
              class="w-9 h-9 bg-gray-100 rounded-full flex items-center justify-center"
            >
              <ChevronRightDoubleIcon class="w-4 h-4 text-gray-700" />
            </div>
            <div class="w-px relative h-[182px] bg-gray-100"></div>
          </div>

          <!-- Target Section -->
          <div class="flex flex-col justify-between">
            <div class="flex flex-col gap-4">
              <div class="flex justify-center bg-gray-50 rounded-lg px-3 py-2">
                <UITextSmMedium class="font-semibold text-gray-700">{{
                  t('target')
                }}</UITextSmMedium>
              </div>

              <UIFormItem :label="t('redirectTo')" path="redirectType">
                <UISelect
                  filterable
                  v-model:value="formValue.redirectType"
                  @change="onChangeRedirectType"
                  id="redirectType"
                  data-testid="redirect-type-select"
                  :options="redirectTypeOptions"
                  :placeholder="t('selectType')"
                  :disabled="!formValue.domain"
                  aria-required="true"
                  :aria-label="t('redirectType')"
                ></UISelect>
              </UIFormItem>

              <UIFormItem
                v-if="formValue.redirectType === REDIRECT_ACTION_TYPE.URL"
                :label="
                  pathScope === REDIRECT_PATH_TYPE.ENTIRE
                    ? t('customDomain')
                    : t('targetUrl')
                "
                path="targetUrl"
              >
                <UIInput
                  v-model="formValue.targetUrl"
                  id="targetUrl"
                  data-testid="target-url-input"
                  :placeholder="t('targetUrlPlaceholder')"
                  aria-required="true"
                  :aria-label="
                    pathScope === REDIRECT_PATH_TYPE.ENTIRE
                      ? t('customDomain')
                      : t('targetUrl')
                  "
                ></UIInput>
              </UIFormItem>

              <UIFormItem
                v-if="
                  formValue.redirectType === REDIRECT_ACTION_TYPE.FUNNEL ||
                  formValue.redirectType === REDIRECT_ACTION_TYPE.WEBSITE
                "
                :label="
                  formValue.redirectType === REDIRECT_ACTION_TYPE.FUNNEL
                    ? t('funnel')
                    : t('website')
                "
                :required="true"
                :tooltip="funnelWebsiteInfoTooltip"
                path="funnel"
              >
                <UISelect
                  filterable
                  v-model:value="formValue.funnel"
                  id="funnelWebsite"
                  @change="resetForm('funnel')"
                  :placeholder="
                    formValue.redirectType === REDIRECT_ACTION_TYPE.FUNNEL
                      ? t('funnelPlaceholder')
                      : t('websitePlaceholder')
                  "
                  :options="
                    formValue.redirectType === REDIRECT_ACTION_TYPE.FUNNEL
                      ? allFunnels
                      : allWebsite
                  "
                  aria-required="true"
                  :aria-label="
                    formValue.redirectType === REDIRECT_ACTION_TYPE.FUNNEL
                      ? t('funnel')
                      : t('website')
                  "
                ></UISelect>
              </UIFormItem>

              <UIFormItem
                v-if="
                  (formValue.redirectType === REDIRECT_ACTION_TYPE.FUNNEL ||
                    formValue.redirectType === REDIRECT_ACTION_TYPE.WEBSITE) &&
                  formValue.funnel
                "
                :label="
                  formValue.redirectType === REDIRECT_ACTION_TYPE.FUNNEL
                    ? t('step')
                    : t('page')
                "
                path="step"
              >
                <UISelect
                  filterable
                  v-model:value="formValue.step"
                  id="step"
                  :options="stepOptions"
                  :placeholder="
                    formValue.redirectType === REDIRECT_ACTION_TYPE.FUNNEL
                      ? t('stepPlaceholder')
                      : t('pagePlaceholder')
                  "
                  aria-required="true"
                  :aria-label="
                    formValue.redirectType === REDIRECT_ACTION_TYPE.FUNNEL
                      ? t('step')
                      : t('page')
                  "
                ></UISelect>
              </UIFormItem>

              <UIFormItem
                :label="t('existingDomain')"
                path="targetDomain"
                v-if="formValue.redirectType === REDIRECT_ACTION_TYPE.ALL"
              >
                <UISelect
                  filterable
                  v-model:value="formValue.targetDomain"
                  :placeholder="t('selectDomainPlaceholder')"
                  :clearable="true"
                  id="targetDomain"
                  :options="targetDomainOptions"
                  aria-required="true"
                  :aria-label="t('existingDomain')"
                ></UISelect>
              </UIFormItem>
            </div>

            <!-- Target Preview Section -->
            <div
              class="flex flex-col gap-2 mt-3"
              v-if="shouldShowTargetPreview"
            >
              <UITextSmMedium class="text-gray-700">{{
                t('preview') + ':'
              }}</UITextSmMedium>
              <div class="flex items-center gap-1 p-3 bg-gray-50 rounded-lg">
                <UITextSmMedium
                  v-if="
                    targetPreviewUrl !== t('stepPath') &&
                    targetPreviewUrl !== t('pagePath')
                  "
                  class="text-gray-900"
                >
                  {{ targetPreviewUrl }}
                </UITextSmMedium>
                <template v-else>
                  <UITextSmMedium class="text-gray-700"
                    >{{ targetPreviewDomain }}/</UITextSmMedium
                  >
                  <UITextSmMedium
                    class="px-2 bg-white text-gray-900 rounded"
                  >
                    {{ targetPreviewUrl }}
                  </UITextSmMedium>
                </template>
              </div>
            </div>
          </div>
        </div>
      </UIForm>
    </UIModalContent>
    <template #footer>
      <UIModalFooter
        :positiveText="
          props.redirectDetails ? t('updateRedirect') : t('addRedirect')
        "
        :negativeText="t('cancel')"
        @positive-click="submitCallback"
        @negative-click="hideModal"
        :loading="processing"
        :disabled="
          processing ||
          (shouldDisableButton && !Boolean(props.redirectDetails?.domain))
        "
        id="modal-footer"
        data-testid="modal-footer"
        type="primary"
        :aria-label="t('aria.modalActions')"
      >
      </UIModalFooter>
    </template>
  </UIModal>
</template>

<style>
.redirect-ui-modal .hl-modal-heading .title {
  padding-bottom: 0px !important;
  align-items: center !important;
}

/* Remove spacing between prefix "/" and input placeholder */
.path-prefix {
  margin-right: 0 !important;
  padding-right: 0 !important;
}

/* Target the prefix wrapper to remove spacing */
:deep([data-testid='path-input'] .n-input__prefix) {
  padding-right: 0 !important;
  margin-right: 0 !important;
}

/* Remove spacing between prefix and input content */
:deep([data-testid='path-input'] .n-input__input-el) {
  padding-left: 0 !important;
}
</style>
