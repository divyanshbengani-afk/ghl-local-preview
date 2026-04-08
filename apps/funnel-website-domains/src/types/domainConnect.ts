export interface DomainConnectPayload {
  team: DOMAIN_CONNECT_PRODUCT_TYPES
  addRootOrWWW?: boolean
  prefillDomain?: string
  migrateDomain?: boolean
}

export enum DOMAIN_CONNECT_PRODUCT_TYPES {
  FUNNELWEBSITE = 'funnelwebsite',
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
