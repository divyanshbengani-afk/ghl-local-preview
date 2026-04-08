<script lang="ts" setup>
import { useFunnelPagesHelper } from '@/composition/useFunnelPagesHelper'
import { validateReservedPath } from '@/helper/utils'
import { useVueI18n } from '@/plugin/vue-i18n'
import { FunnelStep } from '@/types'
import { HelpCircleIcon } from '@gohighlevel/ghl-icons/24/outline'
import {
  UIButton,
  UIForm,
  UIFormItem,
  UIInput,
  UITextXsRegular,
} from '@gohighlevel/ghl-ui'
import { FormInst, FormRules } from 'naive-ui/es/form'
import { computed, ref, watch } from 'vue'

const props = defineProps<{
  stepId: string
  funnelStep: FunnelStep
  domainId: string
}>()

const t = useVueI18n()

const { updateFunnelStep } = useFunnelPagesHelper()

const formRef = ref<{ getForm: () => FormInst } | null>()
const formValue = ref({
  stepName: props.funnelStep.name,
  stepUrl: props.funnelStep.url,
})
const updatingStep = ref(false)

const rules = computed<FormRules>(() => ({
  stepName: {
    required: true,
    trigger: ['input', 'blur'],
    validator(_, value) {
      if (!value?.trim()) {
        return new Error(t('common.inputName'))
      }
      return true
    },
  },
  stepUrl: {
    required: true,
    trigger: ['input', 'blur'],
    async asyncValidator(_, value) {
      try {
        await validateReservedPath(value, t)
        return Promise.resolve(value)
      } catch (error) {
        return Promise.reject(error)
      }
    },
  },
}))

const updateButtonDisabled = computed((): boolean => {
  return (
    updatingStep.value ||
    !formValue.value.stepName.trim() ||
    !formValue.value.stepUrl
  )
})

const _updateFunnelStep = async () => {
  try {
    await formRef.value?.getForm()?.validate()

    const updatedData = {
      name: formValue.value.stepName.trim(),
      url: decodeURIComponent(formValue.value.stepUrl.trim()),
      stepId: props.stepId,
      domainId: props.domainId,
    }

    updatingStep.value = true
    await updateFunnelStep(updatedData)
  } catch (error) {
    console.error('Form validation failed:', error)
  }
}

watch(
  () => props.funnelStep,
  newValue => {
    updatingStep.value = false
    formValue.value.stepUrl = newValue.url
    formValue.value.stepName = newValue.name
  }
)
</script>
<template>
  <div id="publishing-tab" class="p-6 w-1/2 m-auto">
    <UIForm
      id="funnel-step-publish-form"
      ref="formRef"
      :rules="rules"
      :model="formValue"
    >
      <UIFormItem :label="t('funnel.stepName')" path="stepName">
        <UIInput
          id="stepName"
          class="w-1/2"
          v-model="formValue.stepName"
          :placeholder="t('common.inputName')"
        />
      </UIFormItem>
      <UIFormItem
        :label="t('common.stepUrl')"
        path="stepUrl"
        class="url-input-container"
      >
        <div class="flex items-center mb-2" style="margin-left: 2px">
          <UITextXsRegular>
            {{ t('common.multiPathBetaInfo') }}
          </UITextXsRegular>
          <a
            href="https://help.leadconnectorhq.com/support/solutions/articles/155000005651-nested-url-paths-support-guide"
            target="_blank"
            class="ml-2"
            :aria-label="t('common.learnMoreNestedPaths')"
          >
            <HelpCircleIcon class="w-4 h-4 text-gray-500" />
          </a>
          <span class="hl_beta_tag1 ml-2">{{ t('common.beta') }}</span>
        </div>
        <UIInput id="stepUrl" class="w-1/2" v-model="formValue.stepUrl" />
      </UIFormItem>
      <UIButton
        type="primary"
        id="updateStep"
        :disabled="updateButtonDisabled"
        :loading="updatingStep"
        @click="_updateFunnelStep"
        class="w-full justify-center"
      >
        {{ t('funnel.updateStep') }}
      </UIButton>
    </UIForm>
  </div>
</template>
<style>
#publishing-tab {
  width: 70%;
}
@media (max-width: 1100px) {
  #publishing-tab {
    width: 90%;
  }
}
</style>
