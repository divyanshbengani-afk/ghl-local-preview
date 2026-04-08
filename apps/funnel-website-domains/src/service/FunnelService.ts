import config from '@/config'
import { FunnelStep } from '@/types'
import { requests } from '.'
const FUNNEL_SERVICE_URL = `${config?.FUNNEL_SERVICE_URL}/funnel`

interface GetFunnelsByLocationAndDomainParams {
  locationId: string
  domainId: string
}
interface GetFunnelsParams {
  locationId: string
  type?: string
  category?: string
  offset?: string
  parentId?: string
  name?: string
}

interface GetFunnelStep {
  funnelId: string
  stepId: string
}
export interface Funnel {
  _id: string
  locationId: string
  name: string
  originId: string
  url: string
  steps: Array<FunnelStep>
  faviconUrl: string
  trackingCodeHead: string
  trackingCodeBody: string
  domainId: string
  processing: boolean
  type: string
  globalSectionsPath: string
  globalSectionsUrl: string
  globalSectionVersion: number
  globalFonts: string
  updatedBy: string
  orderFormVersion: number
  isLivePaymentMode: boolean
  deleted: boolean
  category: string
  parentId: string
  isChatWidgetLive?: boolean
  imageOptimization?: boolean
}

export interface UpdateFunnelParams {
  locationId?: string
  name?: string
  originId?: string
  url?: string
  faviconUrl?: string
  trackingCodeHead?: string
  trackingCodeBody?: string
  domainId?: string
  processing?: boolean
  type?: string
  globalSectionsPath?: string
  globalSectionsUrl?: string
  globalSectionVersion?: number
  globalFonts?: any[]
  updatedBy?: string
  orderFormVersion?: number
  isLivePaymentMode?: boolean
  deleted?: boolean
  category?: string
  parentId?: string
  ischatWidgetLive?: boolean
  imageOptimization?: boolean
}

interface UpdateFunnelPageParams {
  locationId?: string
  name?: string
  originId?: string
  url?: string
  templateType?: string
  popups?: Array<any>
  colors?: Array<any>
  settings?: object
  general?: object
  meta?: object
  trackingCode?: object
  pageStyles?: string
  pagePreview?: string
  snapshotPreview?: string
  funnelId?: string
  stepId?: string
  firstFetch?: boolean
  importedFrom?: string
  pageDataUrl?: string
  pageDataDownloadUrl?: string
  pageVersion?: number
  sectionUrl?: string
  sectionDownloadUrl?: string
  version?: number
  sectionVersion?: number
  deleted?: boolean
}

export const FunnelServices = {
  getFunnelById: (params: { id: string }) =>
    requests(FUNNEL_SERVICE_URL).get<{ data: Funnel }>(`/fetch/${params.id}`),

  getFunnelsByLocationAndDomain: (
    params: GetFunnelsByLocationAndDomainParams
  ) =>
    requests(FUNNEL_SERVICE_URL).get(`/list/by-location-and-domain`, {
      params,
    }),

  fetchFunnels: (params: GetFunnelsParams) =>
    requests(FUNNEL_SERVICE_URL).get(`/list`, { params }),

  getFunnelStepById: (params: GetFunnelStep) =>
    requests(FUNNEL_SERVICE_URL).get<{ data: FunnelStep }>(
      `/${params.funnelId}/step/${params.stepId}`
    ),

  updateFunnelStep: (params: { funnelId; payload: FunnelStep }) =>
    requests(FUNNEL_SERVICE_URL).put(
      `/step/${params.funnelId}`,
      params.payload
    ),

  updateFunnel: (params: { funnelId: string; payload: UpdateFunnelParams }) =>
    requests(FUNNEL_SERVICE_URL).patch<{ ok: string }>(
      `/update/${params.funnelId}`,
      params.payload
    ),

  updateFunnelPage: (params: {
    pageId: string
    payload: UpdateFunnelPageParams
  }) =>
    requests(FUNNEL_SERVICE_URL).post(
      `/funnel-page/${params.pageId}`,
      params.payload
    ),

  funnelCacheClear: (params: { domains?: string[]; paths?: string[] }) =>
    requests(FUNNEL_SERVICE_URL).post(`/cache/clear`, {
      params,
    }),
}
