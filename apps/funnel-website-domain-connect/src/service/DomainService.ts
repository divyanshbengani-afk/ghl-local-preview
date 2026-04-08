import config from '@/config'
import { requests } from '.'

interface LocationIdInterface {
  locationId: string
}

export type DnsRecord = {
  /**
   * DNS record identifier
   */
  id: string
  /**
   * DNS record type
   */
  type: string
  /**
   * DNS record name
   * @example "example.com"
   */
  name: string
  /**
   * DNS record content
   * @example "127.0.0.1"
   */
  content: string
  proxiable: boolean
  /**
   * Whether the record is receiving the performance and security benefits of Cloudflare
   */
  proxied: boolean
  /**
   * Time to live, in seconds, of the DNS record.
   */
  ttl: number
  locked: boolean
  zone_id: string
  zone_name: string
  created_on: string
  modified_on: string
  priority?: number
  meta: {
    auto_added: boolean
    managed_by_apps: boolean
    managed_by_argo_tunnel: boolean
    source: 'primary' | string
  }
  data?: Record<string, unknown>
}

enum DnsRecordTypeENUM {
  A = 'A',
  AAAA = 'AAAA',
  CNAME = 'CNAME',
  HTTPS = 'HTTPS',
  TXT = 'TXT',
  SRV = 'SRV',
  LOC = 'LOC',
  MX = 'MX',
  NS = 'NS',
  CERT = 'CERT',
  DNSKEY = 'DNSKEY',
  DS = 'DS',
  NAPTR = 'NAPTR',
  SMIMEA = 'SMIMEA',
  SSHFP = 'SSHFP',
  SVCB = 'SVCB',
  TLSA = 'TLSA',
  URI = 'URI',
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
}

export interface ResponseInterface<T> {
  data: T
  count?: number
}

export interface FetchDomainRecordInterface {
  page: number
  search?: string
  name?: string
  type?: string
  limit: number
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

export interface DomainAvailabilityInterface extends LocationIdInterface {
  domain: string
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

export const DomainService = {
  fetchRecords: (domainId: string, query: FetchDomainRecordInterface) =>
    requests(config.DOMAIN_SERVICE_URL).get<DomainRecordResponseInterface>(
      `/domain/${domainId}/records`,
      {
        params: query,
      }
    ),
  createRecord: (domainId: string, body: CreateDnsRecordInterface) =>
    requests(config.DOMAIN_SERVICE_URL).post(
      `/domain/${domainId}/record`,
      body
    ),
  deleteRecord: (domainId: string, recordId: string) =>
    requests(config.DOMAIN_SERVICE_URL).delete(
      `/domain/${domainId}/record/${recordId}`
    ),
  updateRecord: (
    domainId: string,
    recordId: string,
    body: CreateDnsRecordInterface
  ) =>
    requests(config.DOMAIN_SERVICE_URL).patch(
      `/domain/${domainId}/record/${recordId}`,
      body
    ),
  replaceRecord: (
    domainId: string,
    recordId: string,
    body: CreateDnsRecordInterface
  ) =>
    requests(config.DOMAIN_SERVICE_URL).put(
      `/domain/${domainId}/record/${recordId}`,
      body
    ),
}
