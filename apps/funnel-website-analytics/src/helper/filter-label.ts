import { Globe01Icon, Monitor05Icon } from '@gohighlevel/ghl-icons/24/outline'
import { capitalize } from 'lodash'
import { h, inject } from 'vue'
import { countryDetails } from './countryIcon'
import { generateDeviceIcons } from './deviceIcon'

const localeLangMap: Record<string, string> = {
  en_US: 'en',
  es: 'es',
  fr_FR: 'fr-FR',
  fr_CA: 'fr-CA',
  it: 'it',
  fi: 'fi',
  de: 'de',
  da: 'da',
  nl: 'nl',
  no: 'no',
  pt_BR: 'pt-BR',
  pt_PT: 'pt-PT',
  sv: 'sv',
}

/**
 * Get country name from country code using Intl.DisplayNames API
 * @param countryCode - ISO 3166-1 alpha-2 country code (e.g., 'US', 'BR', 'DE')
 * @returns Localized country name or the original code if conversion fails
 */
const getCountryNameFromCode = (countryCode: string): string => {
  if (!countryCode) return countryCode

  const locale = inject<any>('locale')

  try {
    const regionNames = new Intl.DisplayNames([localeLangMap[locale || 'en_US'] || 'en'], {
      type: 'region',
    })
    return regionNames.of(countryCode) || countryCode
  } catch (e) {
    // Fallback if country code is invalid
    return countryCode
  }
}

/**
 * Get country label renderer with flag icon for HLSelect renderOption
 * @param countryCode - Country code (e.g., 'US', 'BR', 'DE')
 * @returns VNode with flag and country name
 */
export const getCountryLabelRenderer = (countryCode: string) => {
  if (!countryCode) return undefined

  const countryName = getCountryNameFromCode(countryCode)
  const countryDetail = countryDetails.find(country => country.code.toLowerCase() === countryCode.toLowerCase())

  // Return render function for HLSelect renderOption
  return h('div', { class: 'flex items-center gap-2' }, [
    h(countryDetail?.icon || Globe01Icon, { class: 'w-3.5 h-3.5 rounded-lg' }),
    h('span', {}, countryName),
  ])
}

// Generate device icons as components (not images)
const deviceIcons = generateDeviceIcons(false)

/**
 * Get device label renderer with device icon for HLSelect renderOption
 * @param deviceType - Device type (e.g., 'mobile', 'desktop', 'tablet')
 * @returns Render function that returns VNode with device icon and name
 */
export const getDeviceLabelRenderer = (deviceType: string) => {
  if (!deviceType) return undefined

  const deviceDetail = deviceIcons.find(device => device.name.toLowerCase() === deviceType.toLowerCase())

  // Return render function for HLSelect renderOption
  return h('div', { class: 'flex items-center gap-2' }, [
    h(deviceDetail?.icon || Monitor05Icon, { class: 'w-3.5 h-3.5' }),
    h('span', {}, capitalize(deviceType)),
  ])
}
