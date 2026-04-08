import config from '@/config'
import { requests } from '.'

interface GetFunnelStatsParams {
  funnelId: string
  fromDate: string
  toDate: string
  stepId?: string
  controlPageUrl?: string
  variationPageUrl?: string
  locationId?: string
}

interface ResetFunnelStatsParams {
  funnelId: string
  locationId: string
}

export const StatsServices = {
  getFunnelStats: (params: GetFunnelStatsParams) =>
    requests(config.STATS_SERVICE_URL).get(`/`, { params }),
  resetFunnelStats: (params: ResetFunnelStatsParams) =>
    requests(config.STATS_SERVICE_URL).delete(
      `/?funnelId=${params.funnelId}&locationId=${params.locationId}`
    ),
}
