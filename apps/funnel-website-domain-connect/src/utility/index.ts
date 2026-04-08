import config from '@/config'
import { WordpressService } from '@/service/WordpressService'
import { DOMAIN_CONNECT_PRODUCT_TYPES, DOMAIN_HUB_CONNECTED_PRODUCT_TYPE } from '@/types'
import { useVueI18n } from '../plugin/vue-i18n'

export const getSubDomainUrl = async (payload: { productTeam: DOMAIN_CONNECT_PRODUCT_TYPES; domain: string; locationId: string }) => {
  switch (payload.productTeam) {
    case DOMAIN_CONNECT_PRODUCT_TYPES.FUNNELWEBSITE:
      return config.FUNNEL_SUB_DOMAIN_URL
    case DOMAIN_CONNECT_PRODUCT_TYPES.CLIENTPORTAL:
      return config.CLIENT_PORTAL_SUB_DOMAIN_URL
    case DOMAIN_CONNECT_PRODUCT_TYPES.VIBE:
      return config.VIBE_SUB_DOMAIN_URL
    case DOMAIN_CONNECT_PRODUCT_TYPES.APIDOMAIN:
      return config.API_DOMAIN_SUB_DOMAIN_URL
    case DOMAIN_CONNECT_PRODUCT_TYPES.WHITELABELAPP:
      return config.WHITELABEL_APP_SUB_DOMAIN_URL
    case DOMAIN_CONNECT_PRODUCT_TYPES.DOMAINBRANDING:
      return config.DOMAIN_BRANDED_SUB_DOMAIN_URL
    case DOMAIN_CONNECT_PRODUCT_TYPES.WORDPRESS: {
      const { data } = await WordpressService.getWordpressCNAMEAddress({
        domain: payload.domain,
        locationId: payload.locationId,
      })
      return data.cnameValue
    }
    default:
      return config.FUNNEL_SUB_DOMAIN_URL
  }
}

export const getRootDomainIP = (productTeam: DOMAIN_CONNECT_PRODUCT_TYPES) => {
  switch (productTeam) {
    case DOMAIN_CONNECT_PRODUCT_TYPES.FUNNELWEBSITE:
      return config.FUNNEL_ROOT_DOMAIN_IP_ADDRESS
    case DOMAIN_CONNECT_PRODUCT_TYPES.CLIENTPORTAL:
      return config.CLIENT_PORTAL_ROOT_DOMAIN_IP_ADDRESS
    case DOMAIN_CONNECT_PRODUCT_TYPES.VIBE:
      return config.VIBE_ROOT_DOMAIN_IP_ADDRESS
    case DOMAIN_CONNECT_PRODUCT_TYPES.WORDPRESS:
      return config.WORDPRESS_ROOT_DOMAIN_IP_ADDRESS
    default:
      return config.FUNNEL_ROOT_DOMAIN_IP_ADDRESS
  }
}

export const getHelpVideoLink = (productTeam: DOMAIN_CONNECT_PRODUCT_TYPES) => {
  switch (productTeam) {
    case DOMAIN_CONNECT_PRODUCT_TYPES.FUNNELWEBSITE:
      return 'https://www.youtube.com/watch?v=Qg1hI_hhWY0&amp;ab_channel=LeadConnector'
    default:
      return 'https://www.youtube.com/watch?v=Qg1hI_hhWY0&amp;ab_channel=LeadConnector'
  }
}

export const getAnotherProduct = (conflictingProduct: string) => {
  const t = useVueI18n()
  switch (conflictingProduct) {
    case DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.SITES:
      return `${t('funnel')}/${t('website')}/${t('store')}/${t('blog')}/${t('webinar')}`
    case DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.WORDPRESS:
      return t('wordpress')
    case DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.CLIENT_PORTAL:
      return t('clientPortal')
    case DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.EMAIL_ISV:
      return t('email')
    case DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.BRANDED_DOMAIN:
      return t('brandedDomain')
    case DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.VIBE:
      return t('aiStudio')
    default:
      return ''
  }
}

export const goToDomainSettings = (router: any, locationId: string) => {
  const path = router.resolve({
    name: 'domain_settings',
    params: { location_id: locationId },
  })
  window.open(path.href, '_blank')
}
