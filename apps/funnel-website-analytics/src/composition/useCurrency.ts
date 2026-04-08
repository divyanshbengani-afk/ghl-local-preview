import {
  currencyCode,
  currency as currencyList,
} from '@/helper/currency_helper'
import { inject, ref } from 'vue'

import { LocationServices } from '../service/LocationService'

export const useCurrency = async () => {
  const currency = ref('USD')
  const symbol = ref('$')
  const store = inject<any>('store')
  const locationId = store?.state?.locations?.currentLocation?.id || ''

  try {
    const {
      data: { location },
    } = await LocationServices.getById(locationId)
    currency.value = location?.country ? currencyCode[location.country] : 'USD'
    symbol.value = currencyList[currency.value]
      ? currencyList[currency.value].symbol
      : '$'
  } catch (error) {
    symbol.value = '$'
  }

  return {
    currency: currency.value,
    symbol: symbol.value,
  }
}
