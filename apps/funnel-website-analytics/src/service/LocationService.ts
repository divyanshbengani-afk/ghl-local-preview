import { requests } from '.'
import config from '../config'

const LOCATION_SERVICE_URL = config?.LOCATION_SERVICE_URL

export const LocationServices = {
  getById: (locationId: string) =>
    requests(LOCATION_SERVICE_URL).get(`/${locationId}`),
}
