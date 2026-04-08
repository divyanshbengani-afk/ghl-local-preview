import { Domain, FunnelDomainServices } from '@/service/FunnelDomainService'
import {
  DOMAIN_CONNECT_PRODUCT_TYPES,
  SendDomainConnectPayloadInterface,
  TEMPLATE_LOOKUP,
} from '@/types/domain'
import { getCurrentInstance, inject, ref } from 'vue'
import { useRoute } from 'vue-router'
import config from '@/config'
import { helpLinksForDomainConnect } from '@/helper/const'
import { useVueI18n } from '@/plugin/vue-i18n'
import { FunnelRedirectServices } from '@/service/FunnelRedirectService'
import { useEvent } from './useEvent'

// Wildcard path used for creating redirect lookups
const REDIRECT_ALL_PATH = '*'

export const useDomainConnect = () => {
  const { delay } = useEvent()
  const t = useVueI18n()
  const { emit } = getCurrentInstance()
  const route = useRoute()
  const store = inject<any>('store')
  const emitter = inject<any>('emitter')
  const companyId = store?.state?.company?.company?.id
  const locationId = route?.params?.location_id ?? '' as string
  const isDomainConnectProcessing = ref(false)
  const isFunnelWebsiteDefaultDomain = ref(false)
  const funnelDomainDetails = ref<Domain>()

  const getUrl = (payload: SendDomainConnectPayloadInterface) => {
    let url = ''
    if (
      payload.template === TEMPLATE_LOOKUP.a ||
      payload.template === TEMPLATE_LOOKUP.aCname
    ) {
      url = payload.domain
    } else if (payload.template === TEMPLATE_LOOKUP.cname) {
      url = `${payload.subdomain}.${payload.domain}`
    }
    return url
  }

  const domainConnectAddFunnelNewDomain = async (url: string) => {
    const domainUrl = url.trim().toLowerCase()
    if (domainUrl === config.FUNNEL_CNAME_ADDRESS) {
      throw new Error(t('invalidDomain'))
    }
    // duplicated checking of domains across the locations under same company id
    const {
      data: {
        isDomainExistOverOtherAccounts,
        defaultDomainIsSet,
        isAlreadyExistUnderLocation,
      },
    } = await FunnelDomainServices.checkForUniqueDomain({
      domain: url,
      locationId,
      companyId,
    })
    if (isAlreadyExistUnderLocation) {
      return {
        success: false,
        message: t('domainAlreadyExists'),
        domain: undefined,
      }
    }
    if (isDomainExistOverOtherAccounts) {
      throw new Error(t('domainAlreadyExistsInOtherLocation'))
    }

    const subdomain = domainUrl.split('.')[0]
    const domainNotLinkedErrorMessage = {
      message: t('cNameNotFound', {
        subdomain,
        cnameRedirectURL: config.FUNNEL_CNAME_ADDRESS,
        serverIPAddress: config.FUNNEL_SERVER_IP_ADDRESS,
      }),
      helpDocLink: helpLinksForDomainConnect.dns_records_to_not_match,
    }

    try {
      const {
        data: { state },
      } = await FunnelDomainServices.validateDomain(url, locationId)

      if (state === 'CONNECTED') {
        const { data } = await FunnelDomainServices.createDomain({
          defaultDomain: !defaultDomainIsSet,
          companyId,
          locationId,
          robotsTxtCode: '',
          url,
        })
        const params = {
          locationId,
          domain: url,
        }
        try {
          await FunnelDomainServices.attachDomain(params)
          return {
            success: true,
            domain: {
              defaultDomain: data._data.default_domain,
              errorPage: data._data.error_page,
              companyId: data._data.company_id,
              locationId: data._data.location_id,
              defaultPage: data._data.default_page,
              robotsTxtCode: data._data.robots_txt_code,
              url: data._data.url,
              steps: data._data.steps,
              _id: data._id,
            },
          }
        } catch (error) {
          console.error(error)
          throw new Error(t('attachDomainFailed'))
        }
      } else {
        console.error('cname is not mapped properly')
        throw domainNotLinkedErrorMessage
      }
    } catch (error) {
      console.error(
        'error while checking cname --> ',
        domainNotLinkedErrorMessage
      )
      throw domainNotLinkedErrorMessage
    }
  }

  const onReceiveDomainConnect = async (
    payload: SendDomainConnectPayloadInterface
  ) => {
    if (payload.team === DOMAIN_CONNECT_PRODUCT_TYPES.FUNNELWEBSITE) {
      try {
        isDomainConnectProcessing.value = true
        const url = getUrl(payload)
        await delay(20 * 1000) // 20sec delay for detecting DNS changes
        const rootOrSubDomainResponse = await domainConnectAddFunnelNewDomain(
          url
        )
        const addWWWResponse =
          payload.template === TEMPLATE_LOOKUP.aCname
            ? await domainConnectAddFunnelNewDomain(`www.${url}`)
            : undefined

        /**
         * Redirect logic:
         * - If user enters www.abc.com → create redirect from root → www
         * - If user enters abc.com → create redirect from www → root
         */
        const redirectFromDomainResponse =
          payload.subdomain === 'www'
            ? rootOrSubDomainResponse
            : addWWWResponse
        const redirectToDomainUrl =
          payload.subdomain === 'www'
            ? addWWWResponse?.domain?.url
            : rootOrSubDomainResponse?.domain?.url

        if (
          payload.template === TEMPLATE_LOOKUP.aCname &&
          redirectFromDomainResponse?.domain?.url &&
          redirectToDomainUrl
        ) {
          const { data: lookUpExist } =
            await FunnelRedirectServices.checkIfFunnelLookupAlreadyExists({
              domain: redirectFromDomainResponse.domain.url,
              locationId: redirectFromDomainResponse.domain.locationId,
              path: REDIRECT_ALL_PATH,
            })
          if (lookUpExist?.exists === false) {
            await FunnelRedirectServices.createRedirect({
              action: 'all',
              domain: redirectFromDomainResponse.domain.url,
              locationId: redirectFromDomainResponse.domain.locationId,
              path: REDIRECT_ALL_PATH,
              target: redirectToDomainUrl,
              type: 'redirect',
            })
          }
        }
        emitter.emit('onReceiveDomainConnectConfirmation', {
          flag: true,
        })
        funnelDomainDetails.value = rootOrSubDomainResponse?.domain
          ? rootOrSubDomainResponse?.domain
          : addWWWResponse?.domain

        isFunnelWebsiteDefaultDomain.value =
          rootOrSubDomainResponse?.domain?.defaultDomain || false

        if (!isFunnelWebsiteDefaultDomain.value) {
          emit('showHome')
        }
      } catch (err) {
        isFunnelWebsiteDefaultDomain.value = false
        console.error('Error while sending domain connect payload', err)
        emitter.emit('onReceiveDomainConnectConfirmation', {
          flag: false,
          errorMessage: err?.message ?? '',
          helpDocLink: err?.helpDocLink,
        })
      } finally {
        isDomainConnectProcessing.value = false
      }
    }
  }

  return {
    getUrl,
    domainConnectAddFunnelNewDomain,
    isDomainConnectProcessing,
    onReceiveDomainConnect,
    isFunnelWebsiteDefaultDomain,
    funnelDomainDetails,
  }
}
