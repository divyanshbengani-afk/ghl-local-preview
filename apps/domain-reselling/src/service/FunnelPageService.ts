import config from '@/config'
import { requests } from '.'
const FUNNEL_PAGE_SERVICE_URL = `${config?.FUNNEL_SERVICE_URL}/page`

export interface FunnelPage {
  funnelId: string
  locationId: string
  deleted: boolean
  pageId: string
  sequence: number
  url: string
  _id: string
}

export const FunnelPageServices = {
  getFunnelPages: (params: { funnelId: string; locationId: string }) =>
    requests(FUNNEL_PAGE_SERVICE_URL).get<FunnelPage[]>('/list', {
      params,
    }),
}
