import config from '@/config'
import { requests } from '.'

interface LookupAlreadyExistsParams {
  locationId: string
  domain: string
  path: string
}

interface CreateRedirect {
  locationId: string
  domain: string
  path: string
  target: string
  action: string
  type: string
}

export const FunnelRedirectServices = {
  checkIfFunnelLookupAlreadyExists: (params: LookupAlreadyExistsParams) =>
    requests(config.FUNNEL_SERVICE_URL).post<{ exists: boolean }>(
      `/lookup/exists`,
      params
    ),
  createRedirect: (params: CreateRedirect) =>
    requests(config.FUNNEL_SERVICE_URL).post(`/lookup/redirect`, params),
}
