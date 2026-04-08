import config from '@/config'
import { requests } from '.'
const DOMAIN_SERVICE_URL = `${config?.FUNNEL_SERVICE_URL}/domain`

export interface CreateDomainResponse {
  error?: boolean
  success?: boolean
  message?: string
}

export interface Domain {
  companyId: string
  dateAdded: string
  dateUpdated: string
  defaultDomain: boolean
  defaultPage: string
  deleted: boolean
  _id: string
  locationId: string
  robotsTxtCode: string
  steps: string
  url: string
  isMigrated?: boolean
  xmlMappingPath?: string
  xmlMappingUrl?: string
  errorPage: string
  name?: string
}

export interface DefaultPage {
  funnelId: string
  id: string
  label: string
  stepId: string
  value: string
}

export interface ErrorPage {
  funnelId: string
  stepId: string
}

interface AttachDomainParams {
  locationId: string
  domain: string
}

export interface CreateDomainParams {
  url: string
  robotsTxtCode?: string
  locationId: string
  defaultPage?: string
  errorPage?: string
  defaultDomain?: boolean
  companyId: string
  defaultPageSelectedOption?: DefaultPage
  id?: string
}
interface UpdateDomainParams {
  url: string
  locationId: string
  robotsTxtCode?: string
  defaultPage?: string
  isMigrated?: boolean
  xmlMappingPath?: string
  xmlMappingUrl?: string
  errorPage?: string
}

export interface DomainsResponse {
  domains: Array<Domain>
}

interface CheckUniqueDomainParams {
  domain: string
  locationId: string
  companyId: string
}

interface getFunnelProductsById {
  domainId: string
  locationId: string
}

export interface FunnelChild {
  id: string
  name: string
  pageId: string
  selected: boolean
  url: string
}

export interface Funnel {
  id: string
  name: string
  opened: boolean
  selected: boolean
  children: Array<FunnelChild>
}

export interface CustomPath {
  lastMod: string
  path: string
}

interface CheckUniqueDomain {
  isDomainExistOverOtherAccounts: boolean
  defaultDomainIsSet: boolean
  isAlreadyExistUnderLocation: boolean
}

export const FunnelDomainServices = {
  validateDomain: (domain: string, locationId: string) =>
    requests(DOMAIN_SERVICE_URL).post<{ state: string }>(`/validate`, {
      domain,
      locationId,
    }),
  getDomainById: (params: { id: string; locationId: string }) =>
    requests(DOMAIN_SERVICE_URL).get<{ data: Domain }>(`/${params.id}`, {
      params: {
        locationId: params.locationId,
      },
    }),

  checkForUniqueDomain: (params: CheckUniqueDomainParams) =>
    requests(DOMAIN_SERVICE_URL).get<CheckUniqueDomain>(
      `/funnel-unique-domain`,
      { params }
    ),

  attachDomain: (params: AttachDomainParams) =>
    requests(DOMAIN_SERVICE_URL).post(`/attach-domain`, params),

  createDomain: (params: CreateDomainParams) =>
    requests(DOMAIN_SERVICE_URL).post('', params),

  updateDomain: (params: { domainId: string; payload: UpdateDomainParams }) =>
    requests(DOMAIN_SERVICE_URL).put(`/${params.domainId}`, params.payload),
  getFunnelProductsById: (params: getFunnelProductsById) =>
    requests(DOMAIN_SERVICE_URL).get('/funnel-product-types', {
      params,
    }),
}
