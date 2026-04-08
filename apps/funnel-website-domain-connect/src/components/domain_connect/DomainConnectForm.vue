<script name="DomainConnectForm" setup lang="ts">
import {
  UIButton,
  UICheckbox,
  UIForm,
  UIFormItem,
  UIInput,
  UITextLgMedium,
  UITextSmMedium,
} from '@gohighlevel/ghl-ui'
import { debounce } from 'lodash'
import { FormInst, FormRules } from 'naive-ui/es/form'
import { getDomain, getSubdomain } from 'tldts'
import { computed, onBeforeMount, ref } from 'vue'
import { useVueI18n } from '../../plugin/vue-i18n'
import { DomainConnectConfigurationInterface } from '../../types'

const props = defineProps<{
  configuration: DomainConnectConfigurationInterface
  isRecordAddingProcessing: boolean
}>()

const emit = defineEmits<{
  (
    e: 'next-step',
    payload: {
      domain: string
      subDomainValue: string
      addRootOrWWW: boolean
    }
  ): void
  (
    e: 'manual-flow',
    payload: {
      domain: string
      subDomainValue: string
      addRootOrWWW: boolean
    }
  ): void
}>()

const t = useVueI18n()
const rules = computed<FormRules>(() => ({
  domain: {
    required: true,
    async asyncValidator(_, value) {
      if (!value.trim()) {
        return Promise.reject(new Error(t('domainRequired')))
      }
      if (value) {
        const domain = getDomain(value)
        if (!domain) {
          return Promise.reject(new Error(t('invalidDomain')))
        } else if (domain === 'ludicrous.cloud') {
          return Promise.reject(new Error(t('invalidDomain')))
        } else if (props.configuration.allowOnlySubdomain) {
          const subDomain = getSubdomain(value)
          if (!subDomain) {
            return Promise.reject(new Error(t('invalidSubDomain')))
          }
        }
      }
      return Promise.resolve(value)
    },
    trigger: ['input', 'blur'],
  },
  enableRootOrWWW: {
    required: false,
  },
}))

const formRef = ref<{ getForm: () => FormInst } | null>()
const processing = ref(false)
const formValue = ref<{
  domain: string
  enableRootOrWWW: boolean
}>({
  domain: '',
  enableRootOrWWW: false,
})

const onChangeDomainInput = debounce(() => {
  if (props.configuration.addRootOrWWW) {
    formValue.value.enableRootOrWWW =
      domainDetails.value.showRoot || domainDetails.value.showWWW
  }
}, 500)

const onAddRecordManually = async () => {
  try {
    await formRef.value?.getForm()?.validate()
    emit('manual-flow', {
      domain: domainDetails.value.domain,
      subDomainValue: domainDetails.value.subDomainValue,
      addRootOrWWW: formValue.value.enableRootOrWWW,
    })
  } catch (err) {
    console.error(err)
  }
}

const submitCallback = async () => {
  try {
    processing.value = true
    await formRef.value?.getForm()?.validate()
    emit('next-step', {
      domain: domainDetails.value.domain,
      subDomainValue: domainDetails.value.subDomainValue,
      addRootOrWWW: formValue.value.enableRootOrWWW,
    })
  } catch (err) {
    console.error(err)
  } finally {
    processing.value = false
  }
}

const domainDetails = computed(() => {
  const domain = getDomain(formValue.value.domain) ?? ''
  const subDomainValue = getSubdomain(formValue.value.domain) ?? ''
  const data = {
    showRoot: false,
    showWWW: false,
    label: domain,
    domain,
    subDomainValue,
  }
  if (domain && props.configuration.addRootOrWWW) {
    if (subDomainValue === 'www') {
      data.label = domain
      data.showRoot = true
    } else if (!subDomainValue) {
      data.label = `www.${domain}`
      data.showWWW = true
    }
  }
  return data
})

onBeforeMount(() => {
  formValue.value.domain = props.configuration.prefillDomain ?? ''
  if (props.configuration.prefillDomain) {
    onChangeDomainInput()
  }
})
</script>

<template>
  <UITextLgMedium class="py-3">{{
    props.configuration.migrateDomain
      ? t('migrateFormHeading')
      : t('formHeading')
  }}</UITextLgMedium>
  <UIForm
    ref="formRef"
    :model="formValue"
    :rules="rules"
    class="flex flex-col"
    data-testid="domain-connect-form"
    role="form"
    :aria-label="t('domainConnectFormAriaLabel')"
    id="domain-connect-form"
  >
    <div class="flex gap-2">
      <UIFormItem class="flex-1" :label="t('domainUrl')" path="domain">
        <UIInput
          v-model="formValue.domain"
          @update:modelValue="onChangeDomainInput"
          :disabled="configuration.prefillDomain !== undefined"
          :placeholder="t('domainInputPlaceholder')"
          id="domain"
          data-testid="domain-input"
          :aria-label="t('domainNameInputAriaLabel')"
        />
      </UIFormItem>
    </div>
    <div
      class="flex items-start gap-2 mb-2"
      v-if="domainDetails.showRoot || domainDetails.showWWW"
    >
      <UICheckbox
        id="addRootOrWWW"
        v-model:checked="formValue.enableRootOrWWW"
        data-testid="root-www-switch"
        :aria-label="
          t('addRootOrWWWLabel', {
            domain: domainDetails.label,
            prefillDomain: configuration.prefillDomain,
          })
        "
      />
      <UITextSmMedium role="status">
        {{
          t('addRootOrWWWLabel', {
            domain: domainDetails.label,
            prefillDomain: configuration.prefillDomain,
          }) + ' '
        }}<span
          class="text-primary-700 px-2 py-[2px] rounded-2xl bg-primary-50"
          >{{ t('recommendedDomainLabel') }}</span
        ></UITextSmMedium
      >
    </div>
  </UIForm>
  <div class="flex items-center justify-between mt-8">
    <UIButton
      :loading="isRecordAddingProcessing"
      type="default"
      :text="true"
      id="submit-manually"
      data-testid="manual-submit-button"
      class="flex"
      @click="onAddRecordManually"
      :aria-label="t('addRecordManuallyAriaLabel')"
    >
      <UITextSmMedium class="text-black underline opacity-60">
        {{ isRecordAddingProcessing ? '' : t('addRecordManually') }}
      </UITextSmMedium>
    </UIButton>
    <UIButton
      @click="submitCallback"
      type="primary"
      id="submit-funnel-website"
      data-testid="funnel-submit-button"
      :aria-label="t('continueToNextStepAriaLabel')"
    >
      {{ t('continue') }}
    </UIButton>
  </div>
</template>

<style scoped>
/* without content Wrap default color is success-400 */
:deep(.n-switch.n-switch--active .n-switch__rail) {
  background-color: #155eef;
}
</style>
