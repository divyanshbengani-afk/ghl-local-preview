import { FunnelServices, type DomainResponse } from '@/service/FunnelService'
import { REDIRECT_ACTION_TYPE, REDIRECT_PATH_TYPE } from '@/types'
import type { FormRules } from 'naive-ui/es/form'
import { computed, isRef, type ComputedRef, type Ref } from 'vue'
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

export function useRedirectValidation(
  formValue: Ref<FormValue>,
  pathScope: Ref<REDIRECT_PATH_TYPE>,
  allDomains: Ref<DomainResponse[]>,
  redirectDetails: ComputedRef<any> | any,
  locationId: string
) {
  const t = useVueI18n()

  // Check if we're in edit mode (redirectDetails exists and has domain)
  // Handle both ref and non-ref values for backwards compatibility
  const isEditMode = () => {
    const details = isRef(redirectDetails)
      ? redirectDetails.value
      : redirectDetails
    return Boolean(details?.domain)
  }

  const rules = computed<FormRules>(() => ({
    domain: {
      required: true,
      message: t('domainValidation'),
      trigger: ['input', 'blur'],
    },
    path: [
      {
        required: true,
        validator(_, value) {
          // Check if specific path is selected but no value entered
          if (
            pathScope.value === REDIRECT_PATH_TYPE.SPECIFIC &&
            !value?.trim()
          ) {
            return new Error(t('pathValidation'))
          }

          if (value) {
            const case1 = value.indexOf('/') != 0 ? true : false
            if (
              case1 &&
              formValue.value.redirectType !== REDIRECT_ACTION_TYPE.ALL
            ) {
              return new Error(t('invalidPathSlashMissingErrorMessage'))
            }

            const case2 = value.indexOf(' ') > -1 ? true : false
            if (case2) {
              return new Error(t('invalidPathSpaceErrorMessage'))
            }

            const reservedPaths = [
              '/b/',
              '/c/',
              '/product/',
              '/collections/',
              '/post/',
              '/category/',
              '/author/',
              '/tag/',
            ]
            //If the path is a reserved path, we need to trim the URL to the first slash
            const pathnameWithoutFirstSlash = value.substring(
              value.indexOf('/') + 1
            )
            if (
              reservedPaths.some(path =>
                pathnameWithoutFirstSlash.includes(path)
              )
            ) {
              return new Error(t('errors.reservedPathErrorMessage'))
            }
          }
          return true
        },
        trigger: ['input', 'blur'],
      },
      {
        async asyncValidator(_, value) {
          // Only run expensive API validation on blur and when we have a valid path
          // Skip this validation when editing an existing redirect (edit mode)
          if (value && !isEditMode() && formValue.value.domain) {
            try {
              const domain = allDomains.value.find(
                domain => domain.id === formValue.value.domain
              )?.url
              const {
                data: { exists },
              } = await FunnelServices.checkIfFunnelLookupAlreadyExists({
                domain,
                path: value,
                locationId,
              })
              if (exists) {
                return Promise.reject(
                  new Error(t('pathAlreadyExistErrorMessage'))
                )
              }
            } catch (err) {
              return Promise.reject(
                new Error(t('validationFailedErrorMessage'))
              )
            }
          }
          return Promise.resolve(value)
        },
        trigger: 'blur', // Only trigger API validation on blur
      },
    ],
    redirectType: {
      required: true,
      message: t('redirectTypeValidation'),
      trigger: ['input', 'blur'],
    },
    targetUrl: {
      required:
        formValue.value.redirectType === REDIRECT_ACTION_TYPE.URL
          ? true
          : false,
      trigger: 'blur',
      asyncValidator(_, value) {
        if (formValue.value.redirectType === REDIRECT_ACTION_TYPE.URL) {
          // Use different error message for entire domain vs specific path
          const isEntireDomain = pathScope.value === REDIRECT_PATH_TYPE.ENTIRE
          const emptyErrorMessage = isEntireDomain
            ? t('errors.invalidTargetDomain')
            : t('targetUrlValidation')
          const invalidErrorMessage = isEntireDomain
            ? t('errors.invalidTargetDomainWithPath')
            : t('invalidUrlErrorMessage')

          if (!value || !value.trim()) {
            return Promise.reject(new Error(emptyErrorMessage))
          }

          if (value) {
            if (isEntireDomain) {
              // For entire domain + custom domain: allow optional protocol, but no path, query, port, etc.
              // Valid: google.com, https://google.com, http://blog.google.com
              // Invalid: google.com/path, google.com?query=1, google.com:8080
              const domainPattern = new RegExp(
                '^(https?:\\/\\/)?([a-z\\d]([a-z\\d-]*[a-z\\d])?\\.)+[a-z]{2,}\\/?$',
                'i'
              )

              if (!domainPattern.test(value)) {
                return Promise.reject(new Error(invalidErrorMessage))
              }
            } else {
              // For specific path: allow full URLs
              const urlPattern = new RegExp(
                '^(https?:\\/\\/)?' + // protocol
                  '((([a-z\\d]([a-z\\d-]*[a-z\\d])*)\\.)+[a-z]{2,}|' + // domain name
                  '((\\d{1,3}\\.){3}\\d{1,3}))' + // OR IP (v4) address
                  '(\\:\\d+)?' + // port
                  '(\\/[-a-z\\d%_.@~+?=]*)*' + // path
                  '(\\?[;&a-z\\d%_.@~+=-]*)?' + // query string
                  '(\\#[-a-z\\d_]*)?$',
                'i'
              )

              if (!urlPattern.test(value)) {
                return Promise.reject(new Error(invalidErrorMessage))
              }
            }
          }
        }
        return Promise.resolve(value)
      },
    },
    targetDomain: {
      required:
        formValue.value.redirectType === REDIRECT_ACTION_TYPE.ALL
          ? true
          : false,
      trigger: 'blur',
      message: t('errors.invalidTargetDomain'),
    },
    funnel: {
      required:
        formValue.value.redirectType === REDIRECT_ACTION_TYPE.FUNNEL ||
        formValue.value.redirectType === REDIRECT_ACTION_TYPE.WEBSITE
          ? true
          : false,
      validator(_, value) {
        if (formValue.value.redirectType === REDIRECT_ACTION_TYPE.FUNNEL) {
          if (!value) {
            return new Error(t('funnelValidation'))
          }
        } else if (
          formValue.value.redirectType === REDIRECT_ACTION_TYPE.WEBSITE
        ) {
          if (!value) {
            return new Error(t('websiteValidation'))
          }
        }
        return true
      },
      trigger: ['input', 'blur'],
    },
    step: {
      required:
        formValue.value.redirectType === REDIRECT_ACTION_TYPE.FUNNEL ||
        formValue.value.redirectType === REDIRECT_ACTION_TYPE.WEBSITE
          ? true
          : false,
      validator(_, value) {
        if (formValue.value.redirectType === REDIRECT_ACTION_TYPE.FUNNEL) {
          if (!value) {
            return new Error(t('funnelStepValidation'))
          }
        } else if (
          formValue.value.redirectType === REDIRECT_ACTION_TYPE.WEBSITE
        ) {
          if (!value) {
            return new Error(t('websiteStepValidation'))
          }
        }
        return true
      },
      trigger: ['input', 'blur'],
    },
  }))

  return {
    rules,
  }
}
