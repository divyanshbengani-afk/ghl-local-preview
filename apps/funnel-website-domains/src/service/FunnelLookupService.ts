import config from '@/config'
import { REDIRECT_ACTION_TYPE } from '@/types/redirects'
import { requests } from '.'
const FUNNEL_LOOKUP_SERVICE_URL = `${config?.FUNNEL_SERVICE_URL}/lookup`

export interface CreateFunnelLookupParams {
  funnelId: string
  path: string
  locationId: string
  domain: string
  type: string
  typeId: string
}

interface UpdateFunnelLookupParams {
  funnelId?: string
  typeId?: string
  path?: string
  domain?: string
}

export interface FunnelLookup {
  _id: string
  locationId: string
  funnelId: string
  domain: string
  path: string
  type: string
  typeId: string
  pathLowercase: string
  action: string
  target: string
  deleted: boolean
  type_id?: string // lookup create API response doesn't have typeId instead we get type_id
}
export interface GetLookupByDomainAndPath {
  domain: string
  path: string
  locationId: string
}
export interface GetAllLookups {
  locationId: string
  funnelId: string
}

interface RedirectExistForDomainParams {
  locationId: string
  domain: string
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

export const FunnelLookupServices = {
  getAllLookups: (params: GetAllLookups) =>
    requests(FUNNEL_LOOKUP_SERVICE_URL).get<{ data: FunnelLookup[] }>('/list', {
      params,
    }),

  getLookupByDomainAndPath: (params: GetLookupByDomainAndPath) =>
    requests(FUNNEL_LOOKUP_SERVICE_URL).get<{ data: FunnelLookup }>(
      `/domain-and-path`,
      {
        params,
      }
    ),

  getLookupByTypeId: (stepId: string) =>
    requests(FUNNEL_LOOKUP_SERVICE_URL).get<{ data: FunnelLookup }>(
      `/type/${stepId}`
    ),

  checkUniqueUrl: (params: GetLookupByDomainAndPath) =>
    requests(FUNNEL_LOOKUP_SERVICE_URL).get<{ unique: boolean }>(
      `/funnel-unique-url`,
      {
        params,
      }
    ),

  createFunnelLookup: (params: CreateFunnelLookupParams) =>
    requests(FUNNEL_LOOKUP_SERVICE_URL).post<{
      _data: FunnelLookup
      _id: string
    }>(`/create`, params),

  createMultipleFunnelLookups: (params: Array<CreateFunnelLookupParams>) =>
    requests(FUNNEL_LOOKUP_SERVICE_URL).post(`/multiple`, {
      lookups: params,
    }),

  updateFunnelLookup: (params: {
    lookupId: string
    payload: UpdateFunnelLookupParams
  }) =>
    requests(FUNNEL_LOOKUP_SERVICE_URL).put<{
      _data: FunnelLookup
      _id: string
    }>(`/${params.lookupId}`, params.payload),

  updateMultipleFunnelLookups: (
    params: Array<{
      lookupId: string
      payload: UpdateFunnelLookupParams
    }>
  ) =>
    requests(FUNNEL_LOOKUP_SERVICE_URL).put(`/multiple`, {
      lookups: params,
    }),

  deleteFunnelLookup: (id: string) =>
    requests(FUNNEL_LOOKUP_SERVICE_URL).delete(`/${id}`),

  checkIfRedirectExistForDomain: (params: RedirectExistForDomainParams) =>
    requests(FUNNEL_LOOKUP_SERVICE_URL).post(
      `/redirect-exists-for-domain/`,
      params
    ),
  getRegexRedirects: (params: GetRegexRedirectsParams) =>
    requests(FUNNEL_LOOKUP_SERVICE_URL).get<RedirectResponse[]>(
      `/redirect/regex`,
      {
        params,
      }
    ),
  getBulkRegexRedirects: (query: GetBulkRegexRedirectsParams) => {
    const domains = query.domains.join(',')
    return requests(FUNNEL_LOOKUP_SERVICE_URL).get<RedirectResponse[]>(
      `/redirect/regex/bulk`,
      {
        params: { domains, locationId: query.locationId },
      }
    )
  },
}
