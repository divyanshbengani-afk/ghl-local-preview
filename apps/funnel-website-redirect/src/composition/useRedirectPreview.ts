import type { Funnel } from '@/service/FunnelService'
import { REDIRECT_ACTION_TYPE, REDIRECT_PATH_TYPE } from '@/types'
import { computed, type Ref } from 'vue'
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

export function useRedirectPreview(
  formValue: Ref<FormValue>,
  pathScope: Ref<REDIRECT_PATH_TYPE>,
  domainOptions: Ref<Array<{ label: string; value: string }>>,
  funnelsListForMapping: Funnel[],
  websiteListForMapping: Funnel[],
  targetDomainOptions: Ref<Array<{ label: string; value: string }>>
) {
  const t = useVueI18n()
  // Computed properties for source preview section
  const previewDomain = computed(() => {
    if (!formValue.value.domain) return ''
    return (
      domainOptions.value.find(
        option => option.value === formValue.value.domain
      )?.label || ''
    )
  })

  const previewPath = computed(() => {
    if (pathScope.value === REDIRECT_PATH_TYPE.ENTIRE) return t('restOfThePath')

    // If specific path is selected but no user input (just "/" or empty), show "Specific Path"
    if (
      pathScope.value === REDIRECT_PATH_TYPE.SPECIFIC &&
      (!formValue.value.path || formValue.value.path === '/')
    ) {
      return t('specificPath')
    }

    // Show the actual path user entered, but remove leading "/" to avoid double slash
    const path = formValue.value.path || '/'
    return path.startsWith('/') ? path.substring(1) : path
  })

  // Computed properties for target preview section
  const shouldShowTargetPreview = computed(() => {
    if (!formValue.value.redirectType) return false

    if (formValue.value.redirectType === REDIRECT_ACTION_TYPE.URL) {
      // Show preview only if user has entered at least 1 character
      return (
        formValue.value.targetUrl && formValue.value.targetUrl.trim().length > 0
      )
    }

    if (
      formValue.value.redirectType === REDIRECT_ACTION_TYPE.FUNNEL ||
      formValue.value.redirectType === REDIRECT_ACTION_TYPE.WEBSITE
    ) {
      // Show preview when funnel/website is selected (with or without step/page)
      return !!formValue.value.funnel
    }

    if (formValue.value.redirectType === REDIRECT_ACTION_TYPE.ALL) {
      // Show preview when target domain is selected
      return !!formValue.value.targetDomain
    }

    return false
  })

  // Get the selected funnel/website object
  const selectedFunnelWebsite = computed(() => {
    if (
      formValue.value.redirectType !== REDIRECT_ACTION_TYPE.FUNNEL &&
      formValue.value.redirectType !== REDIRECT_ACTION_TYPE.WEBSITE
    ) {
      return null
    }

    return formValue.value.redirectType === REDIRECT_ACTION_TYPE.FUNNEL
      ? funnelsListForMapping?.find(
          funnel => funnel._id === formValue.value.funnel
        )
      : websiteListForMapping?.find(
          website => website._id === formValue.value.funnel
        )
  })

  // Get the funnel/website domain URL for target preview
  const targetPreviewDomain = computed(() => {
    const funnel = selectedFunnelWebsite.value
    console.log('funnel', selectedFunnelWebsite.value, domainOptions.value)
    if (!funnel) return ''

    // Look up the domain URL using the funnel's domainId
    const domain = domainOptions.value.find(
      option => option.value === funnel.domainId
    )

    return domain?.label || ''
  })

  const targetPreviewUrl = computed(() => {
    if (!shouldShowTargetPreview.value) return ''

    if (formValue.value.redirectType === REDIRECT_ACTION_TYPE.URL) {
      // Return the custom URL entered by user
      return formValue.value.targetUrl || ''
    }

    if (formValue.value.redirectType === REDIRECT_ACTION_TYPE.ALL) {
      // Return the target domain URL
      const targetDomain = targetDomainOptions.value.find(
        option => option.value === formValue.value.targetDomain
      )?.label
      return targetDomain ? `${targetDomain}` : ''
    }

    if (
      formValue.value.redirectType === REDIRECT_ACTION_TYPE.FUNNEL ||
      formValue.value.redirectType === REDIRECT_ACTION_TYPE.WEBSITE
    ) {
      const funnelUrl = targetPreviewDomain.value

      // If step/page is not selected, show placeholder
      if (!formValue.value.step) {
        return formValue.value.redirectType === REDIRECT_ACTION_TYPE.FUNNEL
          ? t('stepPath')
          : t('pagePath')
      }

      const selectedStep = selectedFunnelWebsite.value?.steps?.find(
        step => step.id === formValue.value.step
      )

      if (!selectedStep) return ''

      // Return the full URL: funnel/website URL + step path
      const stepPath = selectedStep.url
      return `${funnelUrl}${
        stepPath.startsWith('/') ? stepPath : '/' + stepPath
      }`
    }

    return ''
  })

  return {
    previewDomain,
    previewPath,
    shouldShowTargetPreview,
    targetPreviewDomain,
    targetPreviewUrl,
  }
}
