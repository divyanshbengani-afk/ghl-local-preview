import config from '@/config'
import { Funnel } from '@/service/FunnelService'
import { FUNNEL_TYPE } from '@/types'

export const USER_ROLES = {
  ADMIN: 'admin',
  USER: 'user',
  AGENCY: 'agency',
  ACCOUNT: 'account',
}

export const copyToClipboard = (text: string) => {
  // Create a temporary textarea element and set its text content to the desired copy value
  const textarea = document.createElement('textarea')
  textarea.value = text

  // Append the textarea to the DOM
  document.body.appendChild(textarea)

  // Select the contents of the textarea
  textarea.select()

  // Copy the selected text to the clipboard using the Clipboard API
  // Note: This API may not be supported by some browsers and requires user permission
  navigator.clipboard.writeText(text)
  // Remove the temporary textarea from the DOM
  document.body.removeChild(textarea)
}

export const FUNNEL_STEP_TABS = {
  overview: 'Overview',
  products: 'Products',
  publish: 'Publishing',
}

export const AUTHORIZE_NET = 'authorize-net'
export const NMI = 'nmi'
export const STRIPE = 'stripe'
export const PAYPAL = 'paypal'
export const CUSTOM_PROVIDER = 'custom-provider'
export const SQUARE = 'square'
export const WHITE_LABEL = 'white-label'

export const OPTIN_FUNNEL_PAGE = 'optin_funnel_page'
export const SALES_FUNNEL_PAGE = 'sales_funnel_page'
export const MISC_FUNNEL_PAGE = 'misc_funnel_page'

export const FUNNEL_PAGE_TYPES = [
  { id: OPTIN_FUNNEL_PAGE, title: 'Optin' },
  { id: SALES_FUNNEL_PAGE, title: 'Order' },
  { id: MISC_FUNNEL_PAGE, title: 'Misc' },
]

export const PRODUCT_TYPE: { [key: string]: string } = {
  SUBSCRIPTION: 'subscription',
  ONETIME: 'oneTime',
  PAYMENT_PLAN: 'paymentPlan',
}

export const PRODUCT_TYPE_OPTIONS = [
  {
    value: 'subscription',
    label: 'Subscription',
  },
  {
    value: 'oneTime',
    label: 'One-Time',
  },
  {
    value: 'paymentPlan',
    label: 'Payment plan',
  },
]
export const PREMIUM_PLAN_STARTING_PRICE = 497

export const getFunnelWebsiteRoute = (funnel: Funnel) => {
  const funnelIsStore = funnel.isStoreActive
  switch (funnel.type) {
    case FUNNEL_TYPE.FUNNEL:
      return 'funnels-page-v2'
    case FUNNEL_TYPE.WEBINAR:
      return 'webinars-funnels-v2'
    case FUNNEL_TYPE.WEBSITE: {
      if (funnelIsStore) {
        return 'stores-funnels-v2'
      } else {
        return 'websites-funnels-v2'
      }
    }
  }
}

export const getFunnelWebsiteListingRoute = (funnel: Funnel) => {
  switch (funnel.type) {
    case FUNNEL_TYPE.FUNNEL:
      return 'all_funnels'
    case FUNNEL_TYPE.WEBINAR:
      return 'webinars_funnels'
    case FUNNEL_TYPE.WEBSITE: {
      if (funnel.isStoreActive) {
        return 'stores_funnels'
      }
      return 'websites_funnels'
    }
  }
}

export type FunnelSourceType = 'website' | 'store'

export const getFunnelSourceType = (
  currentPath: string
): FunnelSourceType | undefined => {
  if (currentPath.includes('/stores')) {
    return 'store'
  }
  if (currentPath.includes('/websites')) {
    return 'website'
  }
  return undefined
}

export const getFunnelStepPageRoute = (funnel: Funnel) => {
  switch (funnel.type) {
    case FUNNEL_TYPE.FUNNEL:
      return 'funnel_steps'
    case FUNNEL_TYPE.WEBINAR:
      return 'webinar_pages'
    case FUNNEL_TYPE.WEBSITE: {
      return 'website_pages'
    }
  }
}

export const mediaCenterEvents = {
  MEDIA_CENTER_OPEN: 'media-library-open',
  MEDIA_CENTER_CLOSE: 'closeMediaModal',
  MEDIA_CENTER_ATTACHMENT: 'media-center:attachment',
}

export const timezones = [
  {
    value: 'Africa/Algiers',
    label: 'Africa/Algiers (GMT+01:00)',
  },
  {
    value: 'Africa/Cairo',
    label: 'Africa/Cairo (GMT+02:00)',
  },
  {
    value: 'Africa/Casablanca',
    label: 'Africa/Casablanca (GMT+01:00)',
  },
  {
    value: 'Africa/Harare',
    label: 'Africa/Harare (GMT+02:00)',
  },
  {
    value: 'Africa/Lagos',
    label: 'Africa/Lagos (GMT+01:00)',
  },
  {
    value: 'Africa/Nairobi',
    label: 'Africa/Nairobi (GMT+03:00)',
  },
  {
    value: 'America/Argentina/Buenos_Aires',
    label: 'America/Argentina/Buenos_Aires (GMT-03:00)',
  },
  {
    value: 'America/Bahia_Banderas',
    label: 'America/Bahia_Banderas (GMT-06:00)',
  },
  {
    value: 'America/Belize',
    label: 'America/Belize (GMT-06:00)',
  },
  {
    value: 'America/Boise',
    label: 'America/Boise (GMT-07:00)',
  },
  {
    value: 'America/Bogota',
    label: 'America/Bogota (GMT-05:00)',
  },
  {
    value: 'America/Caracas',
    label: 'America/Caracas (GMT-04:00)',
  },
  {
    value: 'America/Chicago',
    label: 'America/Chicago (GMT-06:00)',
  },
  {
    value: 'America/Chihuahua',
    label: 'America/Chihuahua (GMT-07:00)',
  },
  {
    value: 'America/Cancun',
    label: 'America/Cancun (GMT-05:00)',
  },
  {
    value: 'America/Detroit',
    label: 'America/Detroit (GMT-05:00)',
  },
  {
    value: 'America/Dawson',
    label: 'America/Dawson (GMT-07:00)',
  },
  {
    value: 'America/Denver',
    label: 'America/Denver (GMT-07:00)',
  },
  {
    value: 'America/Edmonton',
    label: 'America/Edmonton (GMT-07:00)',
  },
  {
    value: 'America/Glace_Bay',
    label: 'America/Glace_Bay (GMT-04:00)',
  },
  {
    value: 'America/Godthab',
    label: 'America/Godthab (GMT-02:00)',
  },
  {
    value: 'America/Guatemala',
    label: 'America/Guatemala (GMT-06:00)',
  },
  {
    value: 'America/Indiana/Indianapolis',
    label: 'America/Indiana/Indianapolis (GMT-05:00)',
  },
  {
    value: 'America/Juneau',
    label: 'America/Juneau (GMT-09:00)',
  },
  {
    value: 'America/Louisville',
    label: 'America/Louisville (GMT-05:00)',
  },
  {
    value: 'America/Los_Angeles',
    label: 'America/Los_Angeles (GMT-08:00)',
  },
  {
    value: 'America/Managua',
    label: 'America/Managua (GMT-06:00)',
  },
  {
    value: 'America/Manaus',
    label: 'America/Manaus (GMT-04:00)',
  },
  {
    value: 'America/Mexico_City',
    label: 'America/Mexico_City (GMT-06:00)',
  },
  {
    value: 'America/Montevideo',
    label: 'America/Montevideo (GMT-03:00)',
  },
  {
    value: 'America/New_York',
    label: 'America/New_York (GMT-05:00)',
  },
  {
    value: 'America/Noronha',
    label: 'America/Noronha (GMT-02:00)',
  },
  {
    value: 'America/Phoenix',
    label: 'America/Phoenix (GMT-07:00)',
  },
  {
    value: 'America/Regina',
    label: 'America/Regina (GMT-06:00)',
  },
  {
    value: 'America/Santiago',
    label: 'America/Santiago (GMT-03:00)',
  },
  {
    value: 'America/Santo_Domingo',
    label: 'America/Santo_Domingo (GMT-04:00)',
  },
  {
    value: 'America/Sao_Paulo',
    label: 'America/Sao_Paulo (GMT-03:00)',
  },
  {
    value: 'America/St_Johns',
    label: 'America/St_Johns (GMT-03:30)',
  },
  {
    value: 'America/Tijuana',
    label: 'America/Tijuana (GMT-08:00)',
  },
  {
    value: 'America/Toronto',
    label: 'America/Toronto (GMT-05:00)',
  },
  {
    value: 'Asia/Almaty',
    label: 'Asia/Almaty (GMT+06:00)',
  },
  {
    value: 'Asia/Amman',
    label: 'Asia/Amman (GMT+03:00)',
  },
  {
    value: 'Asia/Baghdad',
    label: 'Asia/Baghdad (GMT+03:00)',
  },
  {
    value: 'Asia/Baku',
    label: 'Asia/Baku (GMT+04:00)',
  },
  {
    value: 'Asia/Bangkok',
    label: 'Asia/Bangkok (GMT+07:00)',
  },
  {
    value: 'Asia/Colombo',
    label: 'Asia/Colombo (GMT+05:30)',
  },
  {
    value: 'Asia/Dhaka',
    label: 'Asia/Dhaka (GMT+06:00)',
  },
  {
    value: 'Asia/Dubai',
    label: 'Asia/Dubai (GMT+04:00)',
  },
  {
    value: 'Asia/Irkutsk',
    label: 'Asia/Irkutsk (GMT+08:00)',
  },
  {
    value: 'Asia/Jerusalem',
    label: 'Asia/Jerusalem (GMT+03:00)',
  },
  {
    value: 'Asia/Kabul',
    label: 'Asia/Kabul (GMT+04:30)',
  },
  {
    value: 'Asia/Karachi',
    label: 'Asia/Karachi (GMT+05:00)',
  },
  {
    value: 'Asia/Kathmandu',
    label: 'Asia/Kathmandu (GMT+05:45)',
  },
  {
    value: 'Asia/Kolkata',
    label: 'Asia/Kolkata (GMT+05:30)',
  },
  {
    value: 'Asia/Krasnoyarsk',
    label: 'Asia/Krasnoyarsk (GMT+07:00)',
  },
  {
    value: 'Asia/Kuala_Lumpur',
    label: 'Asia/Kuala_Lumpur (GMT+08:00)',
  },
  {
    value: 'Asia/Magadan',
    label: 'Asia/Magadan (GMT+11:00)',
  },
  {
    value: 'Asia/Qatar',
    label: 'Asia/Qatar (GMT+03:00)',
  },
  {
    value: 'Asia/Rangoon',
    label: 'Asia/Rangoon (GMT+06:30)',
  },
  {
    value: 'Asia/Seoul',
    label: 'Asia/Seoul (GMT+09:00)',
  },
  {
    value: 'Asia/Shanghai',
    label: 'Asia/Shanghai (GMT+08:00)',
  },
  {
    value: 'Asia/Taipei',
    label: 'Asia/Taipei (GMT+08:00)',
  },
  {
    value: 'Asia/Tehran',
    label: 'Asia/Tehran (GMT+03:30)',
  },
  {
    value: 'Asia/Tokyo',
    label: 'Asia/Tokyo (GMT+09:00)',
  },
  {
    value: 'Asia/Vladivostok',
    label: 'Asia/Vladivostok (GMT+10:00)',
  },
  {
    value: 'Asia/Yakutsk',
    label: 'Asia/Yakutsk (GMT+09:00)',
  },
  {
    value: 'Asia/Yekaterinburg',
    label: 'Asia/Yekaterinburg (GMT+05:00)',
  },
  {
    value: 'Atlantic/Azores',
    label: 'Atlantic/Azores (GMT-01:00)',
  },
  {
    value: 'Atlantic/Canary',
    label: 'Atlantic/Canary (GMT+01:00)',
  },
  {
    value: 'Atlantic/Cape_Verde',
    label: 'Atlantic/Cape_Verde (GMT-01:00)',
  },
  {
    value: 'Australia/Adelaide',
    label: 'Australia/Adelaide (GMT+09:30)',
  },
  {
    value: 'Australia/Brisbane',
    label: 'Australia/Brisbane (GMT+10:00)',
  },
  {
    value: 'Australia/Canberra',
    label: 'Australia/Canberra (GMT+10:00)',
  },
  {
    value: 'Australia/Darwin',
    label: 'Australia/Darwin (GMT+09:30)',
  },
  {
    value: 'Australia/Hobart',
    label: 'Australia/Hobart (GMT+10:00)',
  },
  {
    value: 'Australia/Perth',
    label: 'Australia/Perth (GMT+08:00)',
  },
  {
    value: 'Australia/Sydney',
    label: 'Australia/Sydney (GMT+10:00)',
  },
  {
    value: 'Canada/Atlantic',
    label: 'Canada/Atlantic (GMT-04:00)',
  },
  {
    value: 'Canada/Newfoundland',
    label: 'Canada/Newfoundland (GMT-03:30)',
  },
  {
    value: 'Canada/Saskatchewan',
    label: 'Canada/Saskatchewan (GMT-06:00)',
  },
  {
    value: 'Etc/GMT+12',
    label: 'Etc/GMT+12 (GMT-12:00)',
  },
  {
    value: 'Etc/GMT+2',
    label: 'Etc/GMT+2 (GMT-02:00)',
  },
  {
    value: 'Europe/Amsterdam',
    label: 'Europe/Amsterdam (GMT+01:00)',
  },
  {
    value: 'Europe/Athens',
    label: 'Europe/Athens (GMT+02:00)',
  },
  {
    value: 'Europe/Belgrade',
    label: 'Europe/Belgrade (GMT+01:00)',
  },
  {
    value: 'Europe/Brussels',
    label: 'Europe/Brussels (GMT+01:00)',
  },
  {
    value: 'Europe/Bucharest',
    label: 'Europe/Bucharest (GMT+02:00)',
  },
  {
    value: 'Europe/Helsinki',
    label: 'Europe/Helsinki (GMT+02:00)',
  },
  {
    value: 'Europe/London',
    label: 'Europe/London (GMT+00:00)',
  },
  {
    value: 'Europe/Madrid',
    label: 'Europe/Madrid (GMT+01:00)',
  },
  {
    value: 'Europe/Moscow',
    label: 'Europe/Moscow (GMT+03:00)',
  },
  {
    value: 'Europe/Oslo',
    label: 'Europe/Oslo (GMT+01:00)',
  },
  {
    value: 'Europe/Sarajevo',
    label: 'Europe/Sarajevo (GMT+01:00)',
  },
  {
    value: 'Pacific/Auckland',
    label: 'Pacific/Auckland (GMT+12:00)',
  },
  {
    value: 'Pacific/Fiji',
    label: 'Pacific/Fiji (GMT+12:00)',
  },
  {
    value: 'Pacific/Guam',
    label: 'Pacific/Guam (GMT+10:00)',
  },
  {
    value: 'Pacific/Honolulu',
    label: 'Pacific/Honolulu (GMT-10:00)',
  },
  {
    value: 'Pacific/Midway',
    label: 'Pacific/Midway (GMT-11:00)',
  },
  {
    value: 'Pacific/Tongatapu',
    label: 'Pacific/Tongatapu (GMT+13:00)',
  },
  {
    value: 'US/Alaska',
    label: 'US/Alaska (GMT-09:00)',
  },
  {
    value: 'US/Arizona',
    label: 'US/Arizona (GMT-07:00)',
  },
  {
    value: 'US/Central',
    label: 'US/Central (GMT-06:00)',
  },
  {
    value: 'US/East-Indiana',
    label: 'US/East-Indiana (GMT-05:00)',
  },
  {
    value: 'US/Eastern',
    label: 'US/Eastern (GMT-05:00)',
  },
  {
    value: 'US/Mountain',
    label: 'US/Mountain (GMT-07:00)',
  },
]

export const isURL = (url: string) => {
  if (!url || !url.length) return

  const regExp =
    /([--:\w?@%&+~#=]*\.[a-z]{2,4}\/{0,2})((?:[?&](?:\w+)=(?:\w+))+|[--:\w?@%&+~#=]+)?/
  const match = url.match(regExp)
  return match && match.length
}

export const FUNNEL_AI_LOADING_STATUSES = {
  PAGE: 'https://stcdn.leadconnectorhq.com/funnelAI/icons/page.png',
  ELEMENTS: 'https://stcdn.leadconnectorhq.com/funnelAI/icons/elements.png',
  COLORS: 'https://stcdn.leadconnectorhq.com/funnelAI/icons/colors.png',
  IMAGES: 'https://stcdn.leadconnectorhq.com/funnelAI/icons/images.png',
}

export const getOptimizedThumbnailUrl = (imageUrl: string) => {
  return `${config.IMAGE_SERVICE_URL}/image/f_webp/q_90/r_1500/u_${imageUrl}`
}
