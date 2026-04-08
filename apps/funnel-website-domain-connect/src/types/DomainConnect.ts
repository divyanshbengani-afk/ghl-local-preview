import {
  InitCnameParams,
  InitDomainParams,
  InitEmailParams,
  InitRootDomainAndCnameParams,
  InitRootDomainAndTxtSslParams,
  InitTxtSslParams,
} from '@/service/DomainConnectService'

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

export enum DOMAIN_CONNECT_PROVIDERS {
  CLOUDFLARE = 'cloudflare',
  GOOGLE_DOMAIN = 'Google Domains',
  GO_DADDY = 'GoDaddy',
  IONOS = 'IONOS',
  HIGHLEVEL = 'highlevel',
}

export interface DomainConnectConfigurationInterface {
  team: DOMAIN_CONNECT_PRODUCT_TYPES
  addRootOrWWW?: boolean
  allowOnlySubdomain?: boolean
  prefillDomain?: string
  migrateDomain?: boolean
}

export interface DomainConnectPayloadInterface {
  aRecord?: InitDomainParams
  aCnameRecord?: InitRootDomainAndCnameParams
  cnameRecord?: InitCnameParams
  emailRecord?: InitEmailParams
  txtSslRecord?: InitTxtSslParams
  aTxtSslRecord?: InitRootDomainAndTxtSslParams
}

export enum TEMPLATE_LOOKUP {
  a = 'a',
  textSsl = 'textSsl',
  email = 'email',
  cname = 'cname',
  txtDynamic = 'txtDynamic',
  aCname = 'aCname',
  aTxtSsl = 'aTxtSsl',
}

export interface SendDomainConnectPayloadInterface {
  template: TEMPLATE_LOOKUP
  domain: string
  subdomain: string
  addRootOrWWW: boolean
  team: DOMAIN_CONNECT_PRODUCT_TYPES
}

export interface RecordTableInterface {
  record: string
  host: string
  value: string
}

export enum CONFLICT_TYPES {
  AAAA_RECORD_CONFLICT = 'AAAA_RECORD_CONFLICT',
  A_RECORD_CONFLICT = 'A_RECORD_CONFLICT',
  CAA_RECORD_CONFLICT = 'CAA_RECORD_CONFLICT',
  CONFLICTING_PRODUCT = 'CONFLICTING_PRODUCT',
  BLACKLISTED = 'BLACKLISTED',
}

export enum DOMAIN_HUB_CONNECTED_PRODUCT_TYPE {
  SITES = 'SITES',
  WORDPRESS = 'WORDPRESS',
  CLIENT_PORTAL = 'CLIENT_PORTAL',
  EMAIL_ISV = 'EMAIL_ISV',
  BRANDED_DOMAIN = 'BRANDED_DOMAIN',
  VIBE = 'VIBE',
}
