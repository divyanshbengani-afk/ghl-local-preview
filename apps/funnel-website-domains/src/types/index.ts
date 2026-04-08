interface UpFrontFee {
  amount: string
  currency: string
}
interface CardAuthConfig {
  amount: string
  currency: string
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

interface SplitTestRoute {
  domain: string
  path: string
  lookup_id: string
}

export interface FunnelStepsAvailable {
  id: string
  stepId: string
  funnelId: string
  label: string
  value: string
  domainId: string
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
  route_all_requests?: boolean
  routeAllRequests?: boolean
  additional_routes?: Array<SplitTestRoute>
}

export interface FunnelsList {
  steps: Array<FunnelStep>
  funnelId: string
  label: string
  value: string
  domainId: string
}

export interface FilteredFunnelSteps {
  funnelId: string
  id: string
  label: string
  value: string
}

export interface CustomMapping {
  path: string
  lastMod: string
  id?: string
}

export interface CacheUpdateEventParams {
  event_origin: string
  index_type: string
  domains: Array<string>
  isSplitTestPath?: boolean
}

export interface FunnelPage {
  funnelId: string
  locationId: string
  deleted: boolean
  pageId: string
  sequence: number
  url: string
  _id: string
}
