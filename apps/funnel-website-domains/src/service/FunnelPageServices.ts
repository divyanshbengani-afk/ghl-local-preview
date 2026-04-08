import config from '@/config'
import { FunnelPage } from '@/types'
import { requests } from '.'
const FUNNEL_PAGE_SERVICE_URL = `${config?.FUNNEL_SERVICE_URL}/page`

export const FunnelPageServices = {
  getFunnelPages: (params: { funnelId: string; locationId: string }) =>
    requests(FUNNEL_PAGE_SERVICE_URL).get<FunnelPage[]>('/list', {
      params,
    }),
}
