import config from '@/config'
import { requests } from '.'
const FUNNEL_SERVICE_URL = `${config?.FUNNEL_SERVICE_URL}/funnel`

interface GetFunnelsParams {
  locationId: string
  type?: string
  category?: string
  offset?: string
  parentId?: string
  name?: string
}

export interface FunnelStep {
  stepId: string
  id?: string
  name?: string
  pages?: string[]
  sequence?: number
  url?: string
  type?: string
  originId?: string
  split?: boolean
  control_traffic?: number
  route_all_requests?: boolean
  routeAllRequests?: boolean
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
  isStoreActive: boolean
  deleted: boolean
  category: string
  parentId: string
  isChatWidgetLive?: boolean
  imageOptimization?: boolean
}

export enum FunnelLookupTypeENUM {
  FUNNEL = 'funnel',
  STEP = 'step',
  PAGE = 'page',
  DOMAIN = 'domain',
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

interface GetFunnelStep {
  funnelId: string
  stepId: string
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

export interface FunnelsList {
  id: string
  funnelId: string
  stepId: string
  label: string
  value: string
  domainId: string
}

export const FunnelServices = {
  fetchFunnels: (params: GetFunnelsParams) =>
    requests(FUNNEL_SERVICE_URL).get<{ funnels: Funnel[] }>(`/list`, {
      params,
    }),
  getFunnelById: (params: { id: string }) =>
    requests(FUNNEL_SERVICE_URL).get<{ data: Funnel }>(`/fetch/${params.id}`),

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
}
