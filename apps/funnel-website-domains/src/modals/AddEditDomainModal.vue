<script lang="ts" setup>
import { useEvents } from '@/composition/useEvents'
import { FunnelStep, FunnelStepsAvailable } from '@/types'
import {
  UIForm,
  UIModal,
  UIModalContent,
  UIModalFooter,
  UIModalHeader,
} from '@gohighlevel/ghl-ui'
import { PropType, computed, inject, onMounted, ref, watch } from 'vue'
import AddEditDomainForm from '../components/AddEditDomainForm.vue'
import { isURL, isValidDomainName } from '../helper'
import {
  CreateDomainParams,
  DefaultPage,
  Domain,
  ErrorPage,
} from '../service/DomainService'

import { useVueI18n } from '../plugin/vue-i18n'
import { FunnelLookupServices } from '../service/FunnelLookupService'
import { useRoute } from 'vue-router'

const props = defineProps({
  show: {
    type: Boolean,
  },
  domain: {
    type: Object as PropType<Domain>,
  },
  funnelStepsAvailable: {
    type: Array<FunnelStepsAvailable>,
  },
  isLoadingFunnelSteps: {
    type: Boolean,
  },
})

const emit = defineEmits(['closeModal', 'update:success'])
const formFields = ref({ domainName: '', robotsTxtCode: '' })
const root = ref()
const store = inject<any>('store')
const route = useRoute()
const emitter = inject<any>('emitter')
const locationId = route?.params?.location_id ?? ''
const user = store.user
const submittingDomain = ref(false)
const { addDomainForFunnelOrErrorPage } = useEvents()
const defaultPageSelectedOption = ref<DefaultPage>({
  id: '',
  stepId: '',
  funnelId: '',
  label: '',
  value: '',
})
const defaultErrorPage = ref<ErrorPage>({ funnelId: '', stepId: '' })
const editingDomain = ref(false)
const isURLInvalid = ref(false)
const errorMessage = ref('')
const t = useVueI18n()

const rules = {
  domainName: {
    required: true,
    validator() {
      if (formFields.value.domainName.length >= 64) {
        return new Error(`${t('errors.domainNameLimitError')}`)
      } else if (isURLInvalid.value) {
        return new Error(`${t('errors.urlInvalid')}`)
      } else if (errorMessage.value) {
        return new Error(`${errorMessage.value}`)
      }
      return true
    },
    trigger: ['input', 'blur'],
  },
}
onMounted(() => {
  emitter.on('update:domainsList', response => {
    handleResponse(response)
  })

  emitter.on('create:domain', response => {
    handleResponse(response)
  })
})
// For edit
watch(
  () => props.show,
  val => {
    if (val) {
      if (props.domain?.url) {
        editingDomain.value = true
        formFields.value.domainName = props.domain?.url
      } else {
        editingDomain.value = false
      }
      if (props.domain?.robotsTxtCode)
        formFields.value.robotsTxtCode = props.domain?.robotsTxtCode
      handleDefaultDomainAndErrorPage()
    }
  }
)

watch(
  () => props.funnelStepsAvailable,
  val => {
    if (val) {
      handleDefaultDomainAndErrorPage()
    }
  }
)

const isDomainUpdate = computed(() => props.domain?._id)
const modalTitle = computed(() =>
  isDomainUpdate.value
    ? `${t('common.edit')} ${t('common.domain')}`
    : `${t('common.add')} ${t('common.domain')}`
)
const subDomain = computed(() => {
  if (formFields.value.domainName) {
    const splittingDomain = formFields.value.domainName.split('.')
    return splittingDomain[0]
  }
  return ''
})
const rootDomain = computed(() => {
  if (formFields.value.domainName) {
    const splitByDot = formFields.value.domainName.split('.')
    if (splitByDot.length === 2) {
      // only one dot found in domainName, hence domainName is the root domain
      // e.g. dentistsnear.me --> [dentistsnear, me] --> root = dentistsnear.me
      return formFields.value.domainName
    }
    return formFields.value.domainName.slice(subDomain.value.length + 1)
  }
  return ''
})
const positiveText = computed(() => {
  if (submittingDomain.value) {
    return props.domain?._id ? `${t('common.saving')}` : `${t('common.adding')}`
  } else {
    return props.domain?._id ? `${t('common.save')}` : `${t('common.add')}`
  }
})

const handleDefaultDomainAndErrorPage = () => {
  if (props.domain?.defaultPage)
    setDefaultPageSelectedOption(props.domain?.defaultPage)
  else defaultPageSelectedOption.value = resetDefaultPageObj()
  if (props.domain?.errorPage) setDefaultErrorPage(props.domain.errorPage)
  else defaultErrorPage.value = { funnelId: '', stepId: '' }
}
const handleResponse = response => {
  if (response.error) {
    submittingDomain.value = false
    errorMessage.value = response.message
    root?.value?.getForm()?.validate()
  } else {
    submittingDomain.value = false
    resetFormFields()
  }
}
const resetFormFields = () => {
  formFields.value = {
    domainName: '',
    robotsTxtCode: '',
  }
}
const resetDefaultPageObj = () => {
  return {
    id: '',
    stepId: '',
    funnelId: '',
    label: '',
    value: '',
  }
}
const cancelCallback = () => {
  formFields.value.domainName = ''
  errorMessage.value = ''
  emit('closeModal')
}
const setDefaultPageSelectedOption = (defaultPage: string) => {
  const defaultStepFound = props.funnelStepsAvailable?.find(
    (s: FunnelStep) => s.stepId === defaultPage
  ) as DefaultPage

  if (defaultStepFound) defaultPageSelectedOption.value = defaultStepFound
  else defaultPageSelectedOption.value = resetDefaultPageObj()
}

const setDefaultErrorPage = (page: string) => {
  const defaultErrorPageFound = props.funnelStepsAvailable?.find(
    (s: FunnelStep) => s.stepId === page
  ) as ErrorPage

  if (defaultErrorPageFound) defaultErrorPage.value = defaultErrorPageFound
  else defaultErrorPage.value = resetDefaultPageObj()
}

const submitCallback = async () => {
  try {
    if (
      isURL(formFields.value.domainName) &&
      isValidDomainName(formFields.value.domainName)
    ) {
      submittingDomain.value = true

      const domainDetails = {
        url: formFields.value.domainName,
        id: props.domain?._id,
        robotsTxtCode: formFields.value.robotsTxtCode,
        defaultPage: defaultPageSelectedOption.value?.stepId,
        locationId,
        companyId: store.company.id,
        defaultPageSelectedOption: defaultPageSelectedOption.value,
        errorPage: defaultErrorPage.value?.stepId,
      } as CreateDomainParams

      if (defaultErrorPage.value?.stepId && props.domain) {
        try {
          const {
            data: { data: lookup },
          } = await FunnelLookupServices.getLookupByTypeId(
            defaultErrorPage.value?.stepId
          )

          if (!lookup?._id) {
            await addDomainForFunnelOrErrorPage({
              domain: props.domain,
              page: defaultErrorPage.value,
              createNewLookups: true,
            })
          }
        } catch (error) {
          if (
            error?.response?.status === 404 ||
            error?.response?.status === 400
          ) {
            await addDomainForFunnelOrErrorPage({
              domain: props.domain,
              page: defaultErrorPage.value,
              createNewLookups: true,
            })
          }
          console.error(error?.message || 'Error Finding Lookups')
        }
      }
      emit('update:success', domainDetails)
    } else {
      isURLInvalid.value = true
      root.value.getForm().validate()
    }
  } catch (error) {
    console.error(error)
  }
}
const onInputFormFields = fieldValue => {
  isURLInvalid.value = false
  errorMessage.value = ''
  const [key] = Object.keys(fieldValue)
  formFields.value[key] = fieldValue[key]
}
</script>
<template>
  <UIModal :show="show" @update:show="cancelCallback">
    <template #header>
      <UIModalHeader
        type="primary"
        :title="modalTitle"
        @close="cancelCallback"
        id="modal-header"
      >
      </UIModalHeader>
    </template>
    <UIModalContent>
      <UIForm id="addEditDomain" ref="root" :model="formFields" :rules="rules">
        <AddEditDomainForm
          :domain="domain"
          :funnelStepsAvailable="funnelStepsAvailable"
          :defaultPageSelectedOption="defaultPageSelectedOption.value"
          :defaultErrorPageSelected="defaultErrorPage.stepId"
          :isLoadingFunnelSteps="isLoadingFunnelSteps"
          :rootDomain="rootDomain"
          :subDomain="subDomain"
          :editingDomain="editingDomain"
          @input:formFields="onInputFormFields"
          @setDefaultPage="setDefaultPageSelectedOption"
          @setDefaultErrorPage="setDefaultErrorPage"
        />
      </UIForm>
      <div v-if="user.type == 'agency'" class="hl_help-article">
        {{ t('modals.needHelpConfiguring') }}&nbsp;
        <a
          target="_blank"
          href="https://www.youtube.com/watch?v=Qg1hI_hhWY0&ab_channel=LeadConnector"
        >
          {{ t('modals.watchThisVideo') }}</a
        >
      </div>
    </UIModalContent>
    <template #footer>
      <UIModalFooter
        :positiveText="positiveText"
        :negativeText="`${t('common.cancel')}`"
        :loading="submittingDomain"
        @positive-click="submitCallback"
        @negative-click="cancelCallback"
        id="modal-footer"
        data-testid="domain-modal-footer"
        type="primary"
      >
      </UIModalFooter>
    </template>
  </UIModal>
</template>
