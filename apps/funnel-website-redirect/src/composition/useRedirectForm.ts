import type { Funnel } from '@/service/FunnelService'
import { REDIRECT_ACTION_TYPE, REDIRECT_PATH_TYPE } from '@/types'
import type { FormInst } from 'naive-ui/es/form'
import { computed, ref, type Ref } from 'vue'
import { useVueI18n } from '@/plugin/vue-i18n'

interface FormValue {
  domain: string | null
  path: string
  redirectType: REDIRECT_ACTION_TYPE | null
  funnel: string | null
  step: string | null
  targetUrl: string | null
  targetDomain: string | null
}

export function useRedirectForm(
  formValue: Ref<FormValue>,
  formRef: Ref<{ getForm: () => FormInst } | null>,
  funnelsListForMapping: Funnel[],
  websiteListForMapping: Funnel[],
  pathScope: Ref<REDIRECT_PATH_TYPE>
) {
  const t = useVueI18n()

  const baseRedirectTypeOptions = ref([
    { label: t('targetUrl'), value: REDIRECT_ACTION_TYPE.URL },
    { label: t('funnel'), value: REDIRECT_ACTION_TYPE.FUNNEL },
    { label: t('website'), value: REDIRECT_ACTION_TYPE.WEBSITE },
  ])

  // Computed redirect type options based on path scope
  const redirectTypeOptions = computed(() => {
    // When entire domain is selected, show "Custom Domain" and "Existing Domain" options
    if (pathScope.value === REDIRECT_PATH_TYPE.ENTIRE) {
      return [
        { label: t('customDomain'), value: REDIRECT_ACTION_TYPE.URL },
        { label: t('existingDomain'), value: REDIRECT_ACTION_TYPE.ALL },
      ]
    }
    // When specific path is selected, show base options
    return baseRedirectTypeOptions.value
  })

  const resetForm = (
    type: 'all' | 'domain' | 'funnel' | 'redirect_type' = 'all'
  ) => {
    if (type === 'all') {
      formValue.value = {
        domain: null,
        path: '',
        redirectType: REDIRECT_ACTION_TYPE.WEBSITE,
        targetUrl: '',
        funnel: null,
        step: null,
        targetDomain: null,
      }
      formRef.value?.getForm()?.restoreValidation?.()
    } else if (type === 'domain') {
      formValue.value.path = '/'
      formValue.value.redirectType = null
      formValue.value.targetUrl = null
      formValue.value.funnel = null
      formValue.value.step = null
      formValue.value.targetDomain = null
    } else if (type === 'redirect_type') {
      formValue.value.targetDomain = null
      formValue.value.targetUrl = null
      formValue.value.funnel = null
      formValue.value.step = null
    } else if (type === 'funnel') {
      formValue.value.step = null
    }
  }

  const onChangeRedirectType = (value: REDIRECT_ACTION_TYPE) => {
    resetForm('redirect_type')
    if (value === REDIRECT_ACTION_TYPE.ALL) {
      formValue.value.path = '*'
      formRef.value?.getForm()?.restoreValidation?.()
    }
  }

  const stepOptions = computed(() => {
    let options: Array<{ label: string; value: string }> = []

    if (
      formValue.value.redirectType === REDIRECT_ACTION_TYPE.FUNNEL &&
      formValue.value.funnel
    ) {
      options =
        funnelsListForMapping
          ?.find(funnel => funnel._id === formValue.value.funnel)
          ?.steps?.map(step => ({ label: step.name, value: step.id })) ?? []
    } else if (
      formValue.value.redirectType === REDIRECT_ACTION_TYPE.WEBSITE &&
      formValue.value.funnel
    ) {
      options =
        websiteListForMapping
          ?.find(funnel => funnel._id === formValue.value.funnel)
          ?.steps?.map(step => ({ label: step.name, value: step.id })) ?? []
    }

    return options
  })

  return {
    redirectTypeOptions,
    resetForm,
    onChangeRedirectType,
    stepOptions,
  }
}
