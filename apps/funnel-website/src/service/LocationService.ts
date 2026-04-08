import config from '@/config'
import { LocationInterface } from '@/types'
import { requests } from '.'

interface SearchParams {
  companyId: string
  deleted: boolean
  status?: number
  skip?: number
  limit?: number
  query?: string
}

export interface LocationSearchResponse {
  hit: Array<{ count: number }>
  locations: LocationInterface[]
}

export const LocationServices = {
  getByIds: (ids: string[]) =>
    requests(config.LOCATION_SERVICE_URL).post<LocationSearchResponse>('/ids', {
      ids,
    }),
  search: (params: SearchParams) =>
    requests(config.LOCATION_SERVICE_URL).get<LocationSearchResponse>(
      `/search`,
      {
        params,
      }
    ),
  getById: (locationId: string) =>
    requests(config.LOCATION_SERVICE_URL).get<{ location: LocationInterface }>(
      `/${locationId}`
    ),
}
