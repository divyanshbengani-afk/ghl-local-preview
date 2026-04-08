import config from '@/config'
import { requests } from '.'
const FUNNELS_SERVICE_URL = config?.FUNNELS_SERVICE_URL

interface GetFunnelParams {
  locationId: string
  id: string
}

interface GetFunnelsParams {
  locationId: string
  type: string
  offset: number
  limit: number
  name?: string
}

export interface GetWebinarSessionParams {
  webinarId: string
  locationId: string
  sessionId?: string
}

export const FunnelsServices = {
  getFunnelById: (params: GetFunnelParams) =>
    requests(FUNNELS_SERVICE_URL).get(`/funnel/fetch/${params.id}`, {
      params: { locationId: params.locationId },
    }),
  getFunnels: (params: GetFunnelsParams) =>
    requests(FUNNELS_SERVICE_URL).get(`/funnel/list`, { params }),

  getWebinarSession: (params: GetWebinarSessionParams) =>
    requests(FUNNELS_SERVICE_URL).get(`/funnel/webinar/session`, { params }),
}
