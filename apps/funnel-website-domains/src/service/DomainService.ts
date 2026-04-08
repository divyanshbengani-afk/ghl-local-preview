import config from '@/config'
import { requests } from '.'
const DOMAIN_SERVICE_URL = `${config?.FUNNEL_SERVICE_URL}/domain`

interface ListDomainParams {
  locationId: string
}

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
interface InvalidateCacheParams {
  locationId: string
  domains: Array<string>
  event: string
}

interface DeleteDomain {
  domainId: string
  locationId: string
}
interface AttachDomainParams {
  locationId: string
  domain: string
}

export interface CreateDomainParams {
  url: string
  robotsTxtCode: string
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

export interface GenerateXMLSiteMapParams {
  locationId: string
  domainId: string
  mapping: Array<Funnel>
  custom: Array<CustomPath>
}

interface CheckUniqueDomain {
  isDomainExistOverOtherAccounts: boolean
  defaultDomainIsSet: boolean
  isAlreadyExistUnderLocation: boolean
}

interface PendoEventInterface {
  pendoAccountData: {
    funnel: {
      domainCount: number
    }
  }
}

export const DomainServices = {
  listDomains: (params: ListDomainParams) =>
    requests(DOMAIN_SERVICE_URL).get('/list', { params }),

  getAllDomainsByLocationId: (params: ListDomainParams) =>
    requests(DOMAIN_SERVICE_URL).get('', { params }),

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

  validateDomain: (domain: string, locationId: string) =>
    requests(DOMAIN_SERVICE_URL).post<{ state: string }>(`/validate`, {
      domain,
      locationId,
    }),

  invalidateCache: (params: InvalidateCacheParams) =>
    requests(DOMAIN_SERVICE_URL).post(`/invalidate-cache`, params),

  attachDomain: (params: AttachDomainParams) =>
    requests(DOMAIN_SERVICE_URL).post(`/attach-domain`, params),

  createDomain: (params: CreateDomainParams) =>
    requests(DOMAIN_SERVICE_URL).post('', params),

  updateDomain: (params: { domainId: string; payload: UpdateDomainParams }) =>
    requests(DOMAIN_SERVICE_URL).put(`/${params.domainId}`, params.payload),

  deleteDomain: (params: DeleteDomain) =>
    requests(DOMAIN_SERVICE_URL).delete('', { params }),

  generateXMLSiteMap: (params: GenerateXMLSiteMapParams) =>
    requests(DOMAIN_SERVICE_URL).post('/xml-sitemap', params),

  sendPendoEvent: (locationId: string, payload: PendoEventInterface) =>
    requests(config.LOCATION_SERVICE_URL).put(
      `/${locationId}/meta-content`,
      payload
    ),
}
