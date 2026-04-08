import { REDIRECT_ACTION_TYPE } from '@/types'
import config from '@/config'
import { requests } from '.'

export enum FUNNEL_TYPE {
  FUNNEL = 'funnel',
  WEBSITE = 'website',
}

export interface Step {
  controlTraffic?: number
  id: string
  name: string
  pages: string[]
  sequence: number
  split?: boolean
  type: string
  url: string
  products?: any[]
  additionalRoutes?: any[]
  routeAllRequests?: boolean
  splitEndedAt?: string
  splitStartedAt: any
}

export interface Funnel {
  steps: Step[]
  globalFonts: any[]
  deleted: boolean
  _id: string
  createdBy?: string
  dateAdded: string
  dateUpdated: string
  domainId?: string
  liveMode?: boolean
  locationId: string
  category?: string
  name: string
  orderFormVersion: number
  type: FUNNEL_TYPE
  url: string
  updatedAt?: string
  globalSectionVersion?: number
  globalSectionsPath?: string
  globalSectionsUrl?: string
  faviconUrl?: string
  imageOptimization?: boolean
  isChatWidgetLive?: boolean
  isLivePaymentMode?: boolean
  trackingCodeBody?: string
  trackingCodeHead?: string
  processing?: boolean
  parentId?: string
  updatedBy?: string
}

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

interface InvalidateCacheParams {
  locationId: string
  domains: Array<string>
  event: string
}

interface UpdateRedirect {
  target: string
  action: string
  locationId: string
}

interface GetRedirects {
  locationId: string
  limit: number
  offset: number
  search?: string
}

interface GetFunnelsParams {
  locationId: string
}

export interface DomainResponse {
  robotsTxtCode: string
  dateAdded: string
  deleted: boolean
  companyId: string
  defaultDomain: boolean
  steps: any[]
  locationId: string
  url: string
  defaultPage?: string
  errorPage?: string
  dateUpdated: string
  id: string
  xmlMappingPath?: string
  xmlMappingUrl?: string
}

export interface RedirectResponse {
  _id: string
  action: REDIRECT_ACTION_TYPE
  dateAdded: string
  dateUpdated: string
  deleted: boolean
  domain: string
  locationId: string
  path: string
  pathLowercase: string
  steps: any[]
  target: string
  type: string
  updatedAt: string
}

export interface GetRegexRedirectsParams {
  domainId: string
  locationId: string
}

export interface GetBulkRegexRedirectsParams {
  domains: string[]
  locationId: string
}

export const FunnelServices = {
  getAllDomainsByLocation: (locationId: string) =>
    requests().get<{ domains: DomainResponse[] }>('/domain', {
      params: { locationId },
    }),
  fetchFunnels: (params: GetFunnelsParams) =>
    requests().get<{ funnels: Funnel[]; count: number }>(`/funnel/list`, {
      params,
    }),
  getRedirects: (params: GetRedirects) =>
    requests(config.FUNNEL_SERVICE_URL).get<{
      data: RedirectResponse[]
      count: number
    }>(`/lookup/redirect/list`, {
      params,
    }),
  getRegexRedirects: (params: GetRegexRedirectsParams) =>
    requests(config.FUNNEL_SERVICE_URL).get<RedirectResponse[]>(
      `/lookup/redirect/regex`,
      {
        params,
      }
    ),
  getBulkRegexRedirects: (query: GetBulkRegexRedirectsParams) => {
    const domains = query.domains.join(',')
    return requests(config.FUNNEL_SERVICE_URL).get<RedirectResponse[]>(
      `/lookup/redirect/regex/bulk`,
      {
        params: { domains, locationId: query.locationId },
      }
    )
  },
  createRedirect: (params: CreateRedirect) =>
    requests(config.FUNNEL_SERVICE_URL).post(`/lookup/redirect`, params),
  updateRedirect: (id: string, params: UpdateRedirect) =>
    requests(config.FUNNEL_SERVICE_URL).patch(`/lookup/redirect/${id}`, params),
  deleteRedirect: (id: string, locationId: string) =>
    requests(config.FUNNEL_SERVICE_URL).delete(`/lookup/redirect/${id}`, {
      params: {
        locationId,
      },
    }),
  invalidateCache: (params: InvalidateCacheParams) =>
    requests(config.FUNNEL_SERVICE_URL).post(
      `/domain/invalidate-cache`,
      params
    ),
  checkIfFunnelLookupAlreadyExists: (params: LookupAlreadyExistsParams) =>
    requests(config.FUNNEL_SERVICE_URL).post<{ exists: boolean }>(
      `/lookup/exists`,
      params
    ),
}
