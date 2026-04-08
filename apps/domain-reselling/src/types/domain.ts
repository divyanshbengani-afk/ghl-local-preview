export enum DnsRecordTypeENUM {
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

export type DnsRecordInput = {
  /**
   * DNS record type
   * @example "A"
   */
  type: string
  /**
   * DNS record name (`max length: 255`)
   * @example "example.com"
   */
  name: string
  /**
   * DNS record content
   * @example "127.0.0.1"
   */
  content: string
  /**
   * Time to live, in seconds, of the DNS record.
   * Must be between `60` and `86400`, or `1` for `automatic`.
   * @example 3600
   */
  ttl?: number
  /**
   * Required for MX, SRV and URI records; unused by other record types.
   * Records with lower priorities are preferred.
   * @example: 10
   */
  priority?: number
  /**
   * Whether the record is receiving the performance and security benefits of Cloudflare
   */
  proxied?: boolean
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

interface Error {
  code: number
  message: string
}

interface ResponseBase {
  success: boolean
  errors: Array<Error>
  messages: string[]
}

export type SuggestionInput = {
  query: string
  source_api_key?: string
  match_type?: string
  count?: number
  include_registered?: boolean
  sensitive_content_filter?: boolean
  ip?: string
  currency?: string
}

type DomainPricing = {
  currency: string
  registration_fee: string
  renewal_fee: string
}

export type Domain = {
  name: string
  available: boolean
  availability?: string
  premium: boolean
  tld_offers_privacy: boolean
  pricing: DomainPricing
  pricing_local: DomainPricing
  fees?: DomainPricing
}

export type CheckResult = Partial<Domain> & {
  can_register: boolean
  supported_tld: boolean
}

export interface DomainSuggestionResponse extends ResponseBase {
  result: {
    check_result: CheckResult
    domains: Domain[]
  }
}

export interface UpdateAutoRenewStatusResponse extends ResponseBase {
  result: {
    message: string
  }
}

export interface DomainAvailability extends ResponseBase {
  result: CheckResult
}

export interface CheckTransferConditionsResponse extends ResponseBase {
  result: {
    transferrable: boolean
  }
}

export type RegisterDomainInput = {
  name: string
  auto_renew: boolean
  years: number
  privacy: boolean
}

export interface RegisterDomainResponse extends ResponseBase {
  result: {
    name: string
    message: string
  }
}

export interface ResultInfo {
  count: number
  page: number
  per_page: number
  total_count: number
  total_pages: number
}

export interface GetDomainResponse extends ResponseBase {
  result: CheckResult & {
    last_known_status?: string
    expires_at?: string
    auto_renew?: boolean
  }
}

export interface DnsRecordResponse<T = DnsRecord[]> extends ResponseBase {
  result: T
}

export interface DomainConnectPayload {
  team: DOMAIN_CONNECT_PRODUCT_TYPES
  addRootOrWWW?: boolean
  prefillDomain?: string
  migrateDomain?: boolean
}

export enum DOMAIN_CONNECT_PRODUCT_TYPES {
  FUNNELWEBSITE = 'funnelwebsite',
  CLIENTPORTAL = 'clientportal',
  EMAIL = 'email',
  WORDPRESS = 'wordpress',
  APIDOMAIN = 'apidomain',
  WHITELABELAPP = 'whitelabelapp',
  DOMAINBRANDING = 'domainbranding',
  VIBE = 'vibe',
}

export enum TEMPLATE_LOOKUP {
  a = 'a',
  cname = 'cname',
  aCname = 'aCname',
}

export interface SendDomainConnectPayloadInterface {
  template: TEMPLATE_LOOKUP
  domain: string
  subdomain: string
  addRootOrWWW: boolean
  team: DOMAIN_CONNECT_PRODUCT_TYPES
}

export enum RENEWAL_STATUS {
  FIRST_ATTEMPT_FAILED = 'first',
  SECOND_ATTEMPT_FAILED = 'second',
  AUTO_RENEW_FAILED = 'auto renew failed',
  RENEWAL_SUCCESS = 'renewal success',
}

export enum DOMAIN_TRANSFER_UNAVAILABILITY_REASONS {
  TRANSFER_PROHIBITED_DOMAIN_UNSUPPORTED = 'TRANSFER_PROHIBITED_DOMAIN_UNSUPPORTED',
  TRANSFER_PROHIBITED_DOMAIN_NOT_EXISTS = 'TRANSFER_PROHIBITED_DOMAIN_NOT_EXISTS',
  TRANSFER_PROHIBITED_DOMAIN_ON_CLOUDFLARE = 'TRANSFER_PROHIBITED_DOMAIN_ON_CLOUDFLARE',
  TRANSFER_PROHIBITED_DOMAIN_LOCKED = 'TRANSFER_PROHIBITED_DOMAIN_LOCKED',
  TRANSFER_PROHIBITED_REGISTRY_STATUS = 'TRANSFER_PROHIBITED_REGISTRY_STATUS',
  TRANSFER_PROHIBITED_DOMAIN_OUTSIDE_TRANSFER_WINDOW = 'TRANSFER_PROHIBITED_DOMAIN_OUTSIDE_TRANSFER_WINDOW',
  TRANSFER_PROHIBITED_DOMAIN_MAX_TERM = 'TRANSFER_PROHIBITED_DOMAIN_MAX_TERM',
  TRANSFER_PROHIBITED_INVALID_AUTH_CODE = 'TRANSFER_PROHIBITED_INVALID_AUTH_CODE',
  TRANSFER_PROHIBITED_REGISTRY_STATUS_UNKNOWN = 'TRANSFER_PROHIBITED_REGISTRY_STATUS_UNKNOWN',
  TRANSFER_PROHIBITED_ZONE_NOT_FOUND = 'TRANSFER_PROHIBITED_ZONE_NOT_FOUND',
  TRANSFER_PROHIBITED_ZONE_STATUS_INVALID = 'TRANSFER_PROHIBITED_ZONE_STATUS_INVALID',
  TRANSFER_PROHIBITED_INVALID_ZONE_PLAN = 'TRANSFER_PROHIBITED_INVALID_ZONE_PLAN',
  TRANSFER_PROHIBITED_ZONE_STATUS_UNKNOWN = 'TRANSFER_PROHIBITED_ZONE_STATUS_UNKNOWN',
  DOMAIN_TRANSFER_IN_PENDING_STATE = 'DOMAIN_TRANSFER_IN_PENDING_STATE',
  UNSUPPORTED_TLD = 'UNSUPPORTED_TLD',
  UNKNOWN = 'UNKNOWN',
}

export enum TransferOutModalState {
  REGISTRAR_SELECTION = 'registrar-selection',
  CONFIRM_PROCEED = 'confirm-proceed',
  REASON_CAPTURE = 'reason-capture',
  CHECKING = 'checking',
  TRANSFER_READY = 'transfer-ready',
  CONTACT_SUPPORT = 'contact-support',
  NOT_ELIGIBLE = 'not-eligible',
  NOT_ELIGIBLE_SIMPLE = 'not-eligible-simple',
}

export type SourceApp =
  | 'native'
  | 'email'
  | 'wordpress'
  | 'client_portal'
  | 'branded_domains'
  | 'url_redirects' // TODO: remove url_redirects type after testing
