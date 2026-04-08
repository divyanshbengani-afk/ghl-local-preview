import { DomainResponseInterface } from '@/service/DomainService'

export enum DOMAIN_HUB_CONNECTED_PRODUCT_TYPE {
  PURCHASED_DOMAIN = 'PURCHASED_DOMAIN',
  SITES = 'SITES',
  EMAIL_ISV = 'EMAIL_ISV',
  WORDPRESS = 'WORDPRESS',
  CLIENT_PORTAL = 'CLIENT_PORTAL',
  BRANDED_DOMAIN = 'BRANDED_DOMAIN',
  VIBE = 'VIBE',
}

export interface MetaData {
  connectedProductDomainId: string
  originalConnectedProductDomainId?: string
  targetDomain?: string
  ssl?: string
  verified?: boolean
  wpId?: string
  projectId?: string
}

export interface ConnectedProduct {
  _id: string
  domain: string
  isRootDomain: boolean
  isMigrated: boolean
  product: DOMAIN_HUB_CONNECTED_PRODUCT_TYPE
  meta?: MetaData
  connectedProductDetails?: Record<string, number>
  createdAt: Date
  updatedAt: Date
  isRedirect?: boolean
}

export interface DomainHub {
  _id: string
  domain: string
  locationId: string
  companyId: string
  provider: string | null
  native: boolean
  isPurchased: boolean
  connectedProducts: ConnectedProduct[]
  resellingDetails?: DomainResponseInterface
  pendingTransfer?: boolean
  transferId?: string
}

export interface RenewalPrice {
  renewal_fee: number
  domain: string
}

export interface ManualRenewDomainResponse {
  result: {
    message: string
    name: string
  }
  success: boolean
  errors: any[]
  messages: any[]
}
