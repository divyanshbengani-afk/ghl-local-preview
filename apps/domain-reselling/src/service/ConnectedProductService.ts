import config from '@/config'
import { requests } from '.'

interface LocationDetails {
  location: {
    emailIsvSettings: {
      hasLcEmail: boolean
    }
  }
}

export const ConnectedProductService = {
  fetchWordpressDetails: (locationId: string) =>
    requests(config.WORDPRESS_SERVICE_URL).get<{ offeringEnabled: boolean }>(
      `/payments/location/${locationId}/config`
    ),
  fetchLocationDetails: (locationId: string) =>
    requests(config.LOCATION_SERVICE_URL).get<LocationDetails>(
      `/${locationId}`
    ),
}
