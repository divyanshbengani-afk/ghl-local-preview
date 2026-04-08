import {
  CheckResult,
  DnsRecord,
  DnsRecordTypeENUM,
  DomainSuggestionResponse,
} from '@/types/domain'
import {
  ConnectedProduct,
  DomainHub,
  ManualRenewDomainResponse,
  RenewalPrice,
} from '@/types/domain-hub'

import config from '@/config'
import { requests } from '.'

export interface LocationIdInterface {
  locationId: string
}

interface FetchDomainInterface extends LocationIdInterface {
  limit?: number
  offset?: number
}

export interface SuggestionInterface extends LocationIdInterface {
  query: string
  limit: number
}

export interface DomainResponseInterface extends LocationIdInterface {
  _id: string
  domain: string
  zoneId?: string
  renewAt?: Date
  expiryAt?: Date
  registeredAt?: Date
  autoRenew: boolean
  isVerified: boolean
  createdAt: Date
  companyId?: string
}

export interface ResponseInterface<T> {
  data: T
  count?: number
}

export interface FetchDomainRecordInterface {
  page: number
  search?: string
  limit: number
  pendingZone?: boolean
  type?: string
}

export interface DomainRecordResponseInterface {
  data: DnsRecord[]
  count: number
  totalPages: number
}

export class CreateDnsRecordInterface {
  type: DnsRecordTypeENUM
  name: string
  content: string
  ttl?: number
  priority?: number
  proxied?: boolean
}

export interface DomainCheckAvailabilityInterface extends LocationIdInterface {
  domain: string
  companyId?: string
}

export interface DomainAvailabilityInterface extends LocationIdInterface {
  domains: Array<{
    name: string
    years: number
  }>
  meta?: {
    referringDomain?: string
    purchasedVia?: string
    suggestionsCount?: number
    sourceApp?: string
  }
  companyId: string
}

export interface RebellingConfigResponse {
  message: string
  success: boolean
  data: RebellingResponseData[]
}

export interface RebellingResponseData {
  product: string
  productTitle: string
  meta: {
    productSubTitle: string
    productUnitText: string
    priceRange: number[]
  }
  productAvailability: boolean
  config: Config
}

export interface Config {
  markup: number
  enabled: boolean
  basePrice: number
  optIn: boolean
}

export interface DomainHubListParams {
  locationId: string
  companyId: string
  isNative: boolean
  limit: number
  offset: number
  search?: string
  searchPattern?: 'EXACT' | 'CONTAINS'
}

export interface FetchMigrationRequiredDomainParams {
  locationId: string
  limit: number
  offset: number
  search?: string
}

export interface UpdateBillingConfigRequest {
  entityType: string
  enabled: boolean
  optIn: boolean
  markups: {
    domainPurchase: number
  }
}

export interface DomainTransferOutRequestInterface extends LocationIdInterface {
  domain: string
  reason?: string
  comments?: string
  registrar: string
}

export interface DomainLockStatusRequestInterface {
  locked: boolean
}

export interface DomainLockStatusResponseInterface {
  locked: boolean
  nextAvailableTime?: string
}

export interface DomainTransferEligibilityResponseInterface {
  success: boolean
  canTransfer: boolean
}

export const DomainService = {
  fetchRecords: (domainId: string, query: FetchDomainRecordInterface) =>
    requests().get<DomainRecordResponseInterface>(
      `/domain/${domainId}/records`,
      {
        params: query,
      }
    ),
  buyDomain: (body: DomainAvailabilityInterface) =>
    requests().post(`/reselling/domain/register`, body),
  createRecord: (
    domainId: string,
    body: CreateDnsRecordInterface,
    pendingZone?: boolean
  ) =>
    requests().post(`/domain/${domainId}/record`, body, {
      params: { pendingZone },
    }),
  deleteRecord: (domainId: string, recordId: string, pendingZone?: boolean) =>
    requests().delete(`/domain/${domainId}/record/${recordId}`, {
      params: { pendingZone },
    }),
  updateRecord: (
    domainId: string,
    recordId: string,
    body: CreateDnsRecordInterface,
    pendingZone?: boolean
  ) =>
    requests().patch(`/domain/${domainId}/record/${recordId}`, body, {
      params: { pendingZone },
    }),
  replaceRecord: (
    domainId: string,
    recordId: string,
    body: CreateDnsRecordInterface,
    pendingZone?: boolean
  ) =>
    requests().put(`/domain/${domainId}/record/${recordId}`, body, {
      params: { pendingZone },
    }),
  fetchDomains: (query: FetchDomainInterface) =>
    requests().get<ResponseInterface<DomainResponseInterface[]>>(`/domain`, {
      params: query,
    }),
  fetchSuggestion: (body: SuggestionInterface) =>
    requests().post<ResponseInterface<DomainSuggestionResponse>>(
      `/reselling/domain/suggestions`,
      body
    ),
  checkAvailability: (params: DomainCheckAvailabilityInterface) =>
    requests().get<ResponseInterface<CheckResult>>(
      '/reselling/domain/check-availability',
      { params }
    ),
  checkForResellingBillingPlan: (
    entityId: string,
    entityType: string,
    product: string,
    companyId: string
  ) => {
    return requests(config.REBILLING_SERVICE_URL).get<RebellingConfigResponse>(
      `/billing-config/${entityType}/${entityId}/${product}`,
      { params: { companyId, optIn: true } }
    )
  },
  updateBillingConfig: (
    companyId: string,
    product: string,
    body: UpdateBillingConfigRequest
  ) => {
    return requests(config.REBILLING_SERVICE_URL).put<RebellingConfigResponse>(
      `/billing-config/group/${companyId}/${product}`,
      body
    )
  },
  checkDomainPromotionCampaign: (companyId: string) =>
    requests().get<{ isOfferAvailable: boolean }>(
      `/reselling/check-domain-promotion-campaign/${companyId}`
    ),
  fetchDomainHubList: (params: DomainHubListParams) => {
    return requests().get<ResponseInterface<DomainHub[]>>(`/hub`, {
      params,
    })
  },
  fetchMigrationRequiredDomain: (
    params: FetchMigrationRequiredDomainParams
  ) => {
    return requests().get<ResponseInterface<ConnectedProduct[]>>(
      '/hub/migration-required-domain',
      {
        params,
      }
    )
  },
  updateAutoRenew: (domainId: string, body: { autoRenew: boolean }) => {
    return requests().post(`/reselling/domain/autoRenew/${domainId}`, body)
  },
  getRenewalPrice: (domain: string, locationId: string, companyId: string) =>
    requests().get<ResponseInterface<RenewalPrice>>(
      `/reselling/domain/renewal-price`,
      {
        params: { domain, locationId, companyId },
      }
    ),

  manualRenewDomain: (domainName: string, years?: number, domainId?: string) =>
    requests().post<ResponseInterface<ManualRenewDomainResponse>>(
      '/reselling/domain/manual-renew',
      {
        domainName,
        years,
        domainId,
      }
    ),
  updateDomainLockStatus: (
    domainId: string,
    body: DomainLockStatusRequestInterface
  ) =>
    requests().patch<DomainLockStatusResponseInterface>(
      `/domain/${domainId}/lock-status`,
      body
    ),
  getDomainLockStatus: (domainId: string) =>
    requests().get<DomainLockStatusResponseInterface>(
      `/domain/${domainId}/lock-status`
    ),
  checkDomainTransferEligibility: (domainId: string) =>
    requests().get<DomainTransferEligibilityResponseInterface>(
      `/domain/${domainId}/transfer-eligibility`
    ),
  createDomainTransferOutRequest: (
    domainId: string,
    body: DomainTransferOutRequestInterface
  ) => requests().post(`/domain/${domainId}/transfer-out`, body),
  requestAuthCodeForDomainTransferOut: (domainId: string) =>
    requests().post(`/domain/${domainId}/transfer-out/request-auth-code`),
}
