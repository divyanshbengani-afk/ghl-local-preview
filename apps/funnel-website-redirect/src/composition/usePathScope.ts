import { REDIRECT_ACTION_TYPE, REDIRECT_PATH_TYPE } from '@/types'
import type { FormInst } from 'naive-ui/es/form'
import { computed, type Ref } from 'vue'

interface FormValue {
  domain: string | null
  path: string
  redirectType: REDIRECT_ACTION_TYPE | null
  funnel: string | null
  step: string | null
  targetUrl: string | null
  targetDomain: string | null
}

export function usePathScope(
  formValue: Ref<FormValue>,
  formRef: Ref<{ getForm: () => FormInst } | null>
) {
  const pathScope = computed(() => {
    return formValue.value.path === '*'
      ? REDIRECT_PATH_TYPE.ENTIRE
      : REDIRECT_PATH_TYPE.SPECIFIC
  })

  const onPathScopeChange = (scope: REDIRECT_PATH_TYPE) => {
    if (scope === REDIRECT_PATH_TYPE.ENTIRE) {
      formValue.value.path = '*'
      formValue.value.redirectType = REDIRECT_ACTION_TYPE.ALL
      formRef.value?.getForm()?.restoreValidation?.()
    } else {
      formValue.value.path = '/'
      if (formValue.value.redirectType === REDIRECT_ACTION_TYPE.ALL) {
        formValue.value.redirectType = REDIRECT_ACTION_TYPE.URL
      }
    }
  }

  const onPathInput = (value: string) => {
    if (!value || value.trim() === '') {
      formValue.value.path = '/'
    } else if (value === '/') {
      formValue.value.path = '/'
    } else if (value !== '*' && !value.startsWith('/')) {
      formValue.value.path = '/' + value
    } else {
      formValue.value.path = value.startsWith('/') ? value : '/' + value
    }
  }

  const pathDisplayValue = computed(() => {
    const path = formValue.value.path || '/'
    if (path === '/') {
      return ''
    }
    return path.startsWith('/') ? path.substring(1) : path
  })

  const onPathInputUpdate = (value: string) => {
    const fullPath = value ? '/' + value : '/'
    onPathInput(fullPath)
  }

  return {
    pathScope,
    onPathScopeChange,
    onPathInput,
    pathDisplayValue,
    onPathInputUpdate,
  }
}
