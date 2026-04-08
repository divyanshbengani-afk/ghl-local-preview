export enum FUNNEL_TYPE {
  FUNNEL = 'funnel',
  WEBSITE = 'website',
  STORE = 'store',
  WEBINAR = 'webinar',
}

export enum SHARE_TYPE {
  ALL = 'ALL',
  AGENCY = 'AGENCY',
  REMOVE = 'REMOVE',
}

export enum ShareWithType {
  ALL = 'ALL',
  AGENCY = 'AGENCY',
  REMOVE = 'REMOVE',
}

export interface ActiveUser {
  id: string
  first_name: string
  last_name: string
  email: string
  profile_photo: string
  phone: string
  date_update: any
}
export interface RouteLink {
  name: string
  params: any
  text: string
  id: string
}
interface UpFrontFee {
  amount: string
  currency: string
}
interface CardAuthConfig {
  amount: string
  currency: string
}
interface SplitTestRoute {
  domain: string
  path: string
  lookup_id: string
}

interface FunnelProduct {
  name: string
  id: string
  deleted: boolean
  paymentType: string
  upfrontFee: UpFrontFee
  productPrice: string
  currencyPicked: string
  cardAuthConfig: CardAuthConfig
  plan_id: string
  productDescription?: string
  trialPeriod: string
  numberOfPayments?: number
  bumpProduct?: boolean
  offerId?: string
  priceDisplay?: string
  productName?: string
  product_id?: string
  migrated?: boolean
  newFunnelProductId?: string
}
export interface FunnelStep {
  stepId: string
  id?: string
  name?: string
  pages?: string[]
  sequence?: number
  url?: string
  type?: string
  products?: Array<FunnelProduct>
  originId?: string
  additionalRoutes?: Array<SplitTestRoute>
  split?: boolean
  control_traffic?: number
  split_started_at?: string
  split_ended_at?: string
  route_all_requests?: boolean
  routeAllRequests?: boolean
  additional_routes?: Array<SplitTestRoute>
  domainName?: string
  key?: string
}

export interface FunnelPage {
  locationId?: string
  name?: string
  originId?: string
  url?: string
  templateType?: string
  popups?: Array<any>
  colors?: Array<any>
  settings?: object
  general?: object
  meta?: object
  trackingCode?: object
  pageStyles?: string
  pagePreview?: string
  previewSnapshot?: string
  snapshotPreview?: string
  funnelId?: string
  stepId?: string
  firstFetch?: boolean
  importedFrom?: string
  pageDataUrl?: string
  pageDataDownloadUrl?: string
  pageVersion?: number
  sectionUrl?: string
  sectionDownloadUrl?: string
  version?: number
  sectionVersion?: number
  deleted?: boolean
  _id?: string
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

export enum FunnelLookupType {
  Funnel = 'funnel',
  Step = 'step',
  Page = 'page',
  Domain = 'domain',
}

export const PriceTypes = {
  recurring: 'Recurring',
  one_time: 'One Time',
  oneTime: 'One Time',
  paymentPlan: 'Payment plan',
  subscription: 'Subscription',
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
  xmlMappingPath?: string
  xmlMappingUrl?: string
  errorPage: string
  name?: string
}

export interface Product {
  bumpProduct: boolean
  currencyPicked: string
  deleted: boolean
  id: string
  paymentType: string
  productName: string
  productPrice: string
}

interface Customer {
  contact_name: string
  email: string
}

export interface OrderData {
  customer: Customer
  product: Product
  charge_id: string
  stepName: string
  date_added: Date
}

export interface SecurityHeader {
  key: string
  value: string
}
