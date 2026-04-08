import {
  FUNNEL_TYPE,
  FunnelLookup,
  FunnelPage,
  FunnelStep,
  SHARE_TYPE,
  SecurityHeader,
} from '@/types'

import {
  EndType,
  WebinarFrequency,
  Weekdays,
} from '@/composition/useWebinarHelper'
import config from '@/config'
import { REDIRECT_ACTION_TYPE } from '@/types/redirects'
import { requests } from '.'

export interface Step {
  controlTraffic?: number
  id: string
  name: string
  key?: string
  pages: string[]
  sequence: number
  split?: boolean
  type: 'webinar' | 'store' | 'website' | 'funnel'
  url: string
  products?: any[]
  additionalRoutes?: any[]
  routeAllRequests?: boolean
  splitEndedAt?: string
  splitStartedAt?: any
  templateType?: 'webinar' | 'store' | 'website' | 'funnel'
}

export interface Funnel {
  steps: Step[]
  globalFonts: any[]
  deleted: boolean
  _id: string
  createdBy?: string
  dateAdded: string
  dateUpdated: string
  domainId?: string
  liveMode?: boolean
  locationId: string
  category?: string
  name: string
  orderFormVersion: number
  type: FUNNEL_TYPE
  url: string
  updatedAt?: string
  globalSectionVersion?: number
  globalSectionsPath?: string
  globalSectionsUrl?: string
  faviconUrl?: string
  imageOptimization?: boolean
  isChatWidgetLive?: boolean
  chatWidgetId?: string
  isLivePaymentMode?: boolean
  trackingCodeBody?: string
  trackingCodeHead?: string
  processing?: boolean
  parentId?: string
  updatedBy?: string
  id?: string
  isGdprCompliant?: boolean
  isStoreActive?: boolean
  isOptimisePageLoad?: boolean
  isIframeEnable?: boolean
  requireCreditCard?: boolean
  webinarProperties?: WebinarProperties
}

export type WebinarType = 'demand' | 'live' | 'automated'

export type RecurringSettings = {
  rRule?: string
  endDate?: string | null
  occurrences?: number | null
  frequency?: string | null
  repeat?: number | null
  weeklyDays?: Weekdays[]
  monthlyOccurenceType?: string | null
  monthlyDays?: number[] | null
  monthlyOccurenceWeeks?: number[] | null
  monthlyOccurenceWeekDays?: Weekdays[] | null
  endType?: EndType | null
}
export interface RRuleParams {
  repeat: number
  endDate?: string // ISO string
  occurrences?: number
  frequency: WebinarFrequency
  weeklyDays?: Weekdays[] // e.g. [RRule.MO, RRule.WE]
  monthlyDays?: number[] // e.g. [1, 15, 28]
  monthlyOccurenceWeeks?: number[] // e.g. [1, -1] for first and last
  monthlyOccurenceWeekDays?: Weekdays[] // e.g. [RRule.MO, RRule.TH]
}

export type WebinarProperties = {
  templateName: string
  formId: string
  formName: string
  videoId: string
  videoUrl: string
  videoName: string
  webinarType?: WebinarType
  timezone?: string
  endDate?: string
  endTime?: string
  webinarEndTime?: string
  recurring?: boolean
  recurringSettings?: RecurringSettings
}

export interface UpdateWebinarProperties {
  timezone?: string
  endDate?: string
  endTime?: string
  webinarEndTime?: string
  recurring?: boolean
  recurringSettings?: RecurringSettings
}

export interface UpdateWebinarParams {
  webinarProperties: UpdateWebinarProperties
}

export interface CreateWebinarProperties {
  formId: string
  formName: string
  videoUrl: string
  videoName: string
  videoId: string
  templateName: number
  timezone: string
  endDate: string
  endTime: string
  recurring: boolean
  webinarType: WebinarType
  webinarEndTime?: string
  recurringSettings?: RecurringSettings
}

export interface Domain {
  _id: string
  companyId: string
  dateAdded: string
  dateUpdated: string
  defaultDomain: boolean
  deleted: boolean
  locationId: string
  robotsTxtCode: string
  steps: any[]
  url: string
  updatedAt: string
  defaultPage: string
  errorPage: string
}

export interface FolderEntities {
  _id: string
  entities: number
}

interface GetFunnelsParams {
  locationId: string
  type?: FUNNEL_TYPE
  category?: string
  offset?: number
  limit?: number
  parentId?: string
  name?: string
}

interface DeleteFunnelParams {
  locationId: string
  funnelId: string
  userId: string
}

interface CreateFunnelParams {
  locationId: string
  type: FUNNEL_TYPE
  name: string
  parentId?: string
  sourceType?: string
}

interface CreateFolderParams {
  locationId: string
  type: FUNNEL_TYPE
  name: string
  userId: string
}

interface DeleteFolderParams {
  locationId: string
  id: string
  userId: string
}

interface MoveFunnelToFolderParams {
  locationId: string
  folderId: string
  funnelId: string
  userId: string
}

interface RenameFolderParams {
  locationId: string
  folderId: string
  name: string
  userId: string
}

interface GetFoldersParams {
  locationId: string
  type?: FUNNEL_TYPE
}

interface GetAllFoldersAndEntitiesParams {
  locationId: string
  type: string
}

interface GetShareFunnelUrlParams {
  shareWith: string
  funnelId: string
  companyId: string
  shareId?: string
}

export interface CloneFunnelToLocationParams {
  funnelId: string
  funnelName: string
  locationIds: string[]
  webinarProperties?: {
    endDate?: string
    endTime?: string
  }
}

export interface ShareFunnelResponse {
  funnelName?: string
  funnelId?: string
  shareId?: string
  funnelType?: string
  dateAdded?: Date
  dateUpdated?: Date
  companyId?: string
  shareWith?: string
}

export interface ShareFunnelDetailsResponse {
  funnelName: string
  shareId: string
  shareWith: SHARE_TYPE
}

interface GetFunnelStep {
  funnelId: string
  stepId: string
}

export interface UpdateFunnelParams {
  locationId?: string
  name?: string
  originId?: string
  url?: string
  faviconUrl?: string
  trackingCodeHead?: string
  trackingCodeBody?: string
  domainId?: string
  processing?: boolean
  type?: string
  globalSectionsPath?: string
  globalSectionsUrl?: string
  globalSectionVersion?: number
  globalFonts?: any[]
  updatedBy?: string
  orderFormVersion?: number
  isLivePaymentMode?: boolean
  deleted?: boolean
  category?: string
  parentId?: string
  ischatWidgetLive?: boolean
  imageOptimization?: boolean
  steps: Step[]
}
interface ListFunnelProducts {
  locationId: string
  funnel: string
  step: string
}

interface GetLookupByDomainAndPath {
  domain: string
  path: string
  locationId: string
}

interface GetAllLookups {
  locationId: string
  funnelId: string
  typeId?: string
}

interface UpdateFunnelLookupParams {
  funnelId?: string
  typeId?: string
  path?: string
  domain?: string
}

interface CreateFunnelLookupParams {
  funnelId: string
  path: string
  locationId: string
  domain: string
  type: string
  typeId: string
}

interface Quantity {
  max: number
  allowMultiple: boolean
}
interface CreateFunnelProduct {
  locationId: string
  funnel: string
  step: string
  name: string
  product: string
  price: string
  bumpProduct: boolean
  displayText: string
  authorizeAmount: number
  quantity: Quantity
}

interface UpdateFunnelProduct {
  name: string
  product: string
  price: string
  bumpProduct: boolean
  displayText: string
  authorizeAmount: number
}

interface CloneControlPageParams {
  locationId: string
  pageId: string
  stepName: string
  domainName: string
  alreadyExistingVariationPageId: string
}

interface UpdateFunnelPageParams {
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
  restorePage?: boolean
}

interface CloneFunnelStepParams {
  funnelId: string
  stepId: string
  funnels: Array<string>
  locationId: string
  userId: string
  stepIdToImportInto?: string
  funnelIdToImport?: string
  pageIndexToImport?: string
  pageIndexToImportInto?: string
}
interface StopSplitTestsAndResetParams {
  locationId: string
  funnelId: string
  userId: string
}

interface UpdateFunnelSettingsParams {
  locationId: string
  funnelId: string
  funnelName: string
  funnelPath: string
  domainId: string
  faviconUrl: string
  headTrackingCode: string
  bodyTrackingCode: string
  allowPaymentModeOption: boolean
  paymentMode: boolean
  chatWidget: boolean
  imageOptimization: boolean
}

interface UpdateFunnelNameParams {
  locationId: string
  funnelId: string
  funnelName: string
}

interface GetOrderByLocationParams {
  locationId: string
  funnelId?: string
  stepId?: string
  startDate?: string
  endDate?: string
  limit: number
  skip?: number
}

export interface Order {
  _id: string
  contactId: string
  amount: string
  companyId: string
  stripePlanId: string
  productId: string
  stripeProductId: string
  dateUpdated: Date
  currency: string
  chargeId: string
  funnelId: string
  locationId: string
  stripeCustomerId: string
  paymentType: string
  deleted: boolean
  dateAdded: Date
  stepId: string
  funnelPageId: string
  updatedAt: Date
}

interface LocationAndFunnelParams {
  funnelId: string
  locationId: string
}

interface FunnelUniqueUrl {
  domain: string
  locationId: string
  path?: string
}

export interface CreateStepAndPage {
  step: FunnelStep
  funnelId: string
  domainName?: string
  domainId?: string
  cfUrl?: string
  cfDownloadUrl?: string
}

export interface CreateCustomProductDetailStep extends CreateStepAndPage {
  locationId: string
}

interface FunnelStepOrPageUniqueUrlParams {
  domain: string
  path: string
  name: string
  type: string
}

interface SecurityHeadersResponse {
  securityHeaders: SecurityHeader[]
}

interface UpsertSecurityHeadersParams {
  locationId: string
  funnelId: string
  key: string
  value: string
}

interface DeleteSecurityHeadersParams {
  locationId: string
  funnelId: string
  key: string
}

interface UpdateFunnelAndPageParams {
  locationId: string
  funnelId: string
  restorePageId?: string
  archivePageId?: string
  stepId?: string
  restoreArchivePageId?: string
  funnelStepDetails?: FunnelStep
}

export interface RedirectResponse {
  _id: string
  action: REDIRECT_ACTION_TYPE
  dateAdded: string
  dateUpdated: string
  deleted: boolean
  domain: string
  locationId: string
  path: string
  pathLowercase: string
  steps: any[]
  target: string
  type: string
  updatedAt: string
}

export interface GetRegexRedirectsParams {
  domainId: string
  locationId: string
}

export interface GetBulkRegexRedirectsParams {
  domains: string[]
  locationId: string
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

interface GetRRuleParams {
  rrule: RRuleParams
  startDate: string
  locationId: string
}

export const FunnelServices = {
  createFunnel: (params: CreateFunnelParams) =>
    requests().post(`/funnel/create`, params),
  createStore: (params: CreateFunnelParams) =>
    requests().post(`/funnel/create-store`, params),
  createWebinar: (params: CreateFunnelParams) =>
    requests().post(`/funnel/create-webinar`, params),
  deleteFunnel: (params: DeleteFunnelParams) =>
    requests().post(`/funnel/delete`, params),
  fetchFunnels: (params: GetFunnelsParams) =>
    requests().get<{ funnels: Funnel[]; count: number }>(`/funnel/list`, {
      params,
    }),
  fetchFolders: (params: GetFoldersParams) =>
    requests().get<Funnel[]>(`/funnel/folder/list`, {
      params,
    }),
  createFolder: (params: CreateFolderParams) =>
    requests().post(`/funnel/folder/create`, params),
  deleteFolder: (params: DeleteFolderParams) =>
    requests().post(`/funnel/folder/delete`, params),
  renameFolder: (params: RenameFolderParams) =>
    requests().post(`/funnel/folder/rename`, params),
  moveToFolder: (params: MoveFunnelToFolderParams) =>
    requests().post(`/funnel/move`, params),
  getAllFoldersAndEntities: (params: GetAllFoldersAndEntitiesParams) =>
    requests().get<FolderEntities[]>(`/funnel/folder/entities`, {
      params,
    }),
  getShareFunnelUrl: (params: GetShareFunnelUrlParams) =>
    requests().post<{ data: { shareId: string } }>(
      `/builder/funnel-share-url`,
      params
    ),
  getShareFunnelById: (shareId: string) =>
    requests().get<{ data: ShareFunnelResponse }>(
      `/builder/funnel-share-url/${shareId}`
    ),
  getShareFunnelDetails: (funnelId: string) =>
    requests().get<{
      data: ShareFunnelDetailsResponse
    }>(`/builder/funnel-share-details/${funnelId}`),
  cloneFunnelToLocations: (params: CloneFunnelToLocationParams) =>
    requests().post('/funnel/clone-funnel-to-locations', params),
  getByDomainId: (id: string, locationId: string) =>
    requests().get<{ data: Domain }>(`/domain/${id}`, {
      params: {
        locationId,
      },
    }),
  fetchFunnelById: (funnelId: string) =>
    requests().get<{ data: Funnel }>(`/funnel/fetch/${funnelId}`),
  getFunnelStepById: (params: GetFunnelStep) =>
    requests().get<{ data: FunnelStep }>(
      `/funnel/${params.funnelId}/step/${params.stepId}`
    ),
  updateFunnelStep: (params: { funnelId: string; payload: FunnelStep }) =>
    requests().put(`/funnel/step/${params.funnelId}`, params.payload),

  updateFunnel: (params: { funnelId: string; payload: UpdateFunnelParams }) =>
    requests().patch<{ ok: string }>(
      `/funnel/update/${params.funnelId}`,
      params.payload
    ),
  updateWebinar: (params: { funnelId: string; payload: UpdateWebinarParams }) =>
    requests().patch<{ ok: string }>(
      `/funnel/webinar/${params.funnelId}`,
      params.payload
    ),
  getFunnelPageById: (pageId: string) =>
    requests().get<{ data: FunnelPage }>(`/page/${pageId}`),
  updateFunnelPage: (params: {
    pageId: string
    payload: UpdateFunnelPageParams
  }) =>
    requests().post<{ ok: string }>(
      `/funnel/funnel-page/${params.pageId}`,
      params.payload
    ),
  getDomains: (locationId: string) =>
    requests().get('/domain/', { params: { locationId } }),
  fetchFunnelProducts: (params: ListFunnelProducts) =>
    requests().get('/order-form/products/', { params }),
  getFunnelPages: (params: { funnelId: string; locationId: string }) =>
    requests().get<FunnelPage[]>('/page/list', {
      params,
    }),
  getLookupByDomainAndPath: (params: GetLookupByDomainAndPath) =>
    requests().get<{ data: FunnelLookup }>(`/lookup/domain-and-path`, {
      params,
    }),
  getAllLookups: (params: GetAllLookups) =>
    requests().get<{ data: FunnelLookup[] }>('/lookup/list', {
      params,
    }),
  updateFunnelLookup: (params: {
    lookupId: string
    payload: UpdateFunnelLookupParams
  }) =>
    requests().put<{
      _data: FunnelLookup
      _id: string
    }>(`/lookup/${params.lookupId}`, params.payload),
  createFunnelLookup: (params: CreateFunnelLookupParams) =>
    requests().post<{
      _data: FunnelLookup
      _id: string
    }>(`/lookup/create`, params),
  createFunnelProducts: (params: CreateFunnelProduct) =>
    requests().post('/order-form/products', params),
  findByFunnelProductId: id => requests().get(`/order-form/products/${id}`),
  updateFunnelProducts: (id: string, params: UpdateFunnelProduct) =>
    requests().put(`/order-form/products/${id}`, params),
  deleteFunnelProduct: id => requests().delete(`/order-form/products/${id}`),
  getLookupByTypeId: (stepId: string) =>
    requests().get<{ data: FunnelLookup }>(`/lookup/type/${stepId}`),
  deleteFunnelLookup: (id: string) => requests().delete(`/lookup/${id}`),
  cloneControlPage: (params: CloneControlPageParams) =>
    requests().post(`/funnel/clone-control-page/`, params),
  cloneFunnelStep: (params: CloneFunnelStepParams) =>
    requests().post(`/funnel/clone-funnel-step/`, params),
  deleteFunnelStep: params => requests().post(`/funnel/delete-step`, params),
  stopAllSplitTestsAndReset: (params: StopSplitTestsAndResetParams) =>
    requests().post(`/funnel/stop-all-split-tests-and-reset`, params),
  updateFunnelSettings: (params: UpdateFunnelSettingsParams) =>
    requests().post(`/funnel/update-settings`, params),
  updateFunnelName: (params: UpdateFunnelNameParams) =>
    requests().post(`/funnel/update-funnel-name`, params),
  getOrdersByLocation: (params: GetOrderByLocationParams) =>
    requests().get<{ data: Order[] }>(`/order`, {
      params,
    }),
  getStripeProducts: params =>
    requests(config.BASE_URL).get<{ data: Order[] }>(
      '/stripe/funnel/product_plan/list',
      {
        params,
      }
    ),
  listFunnelProductsByStep: (funnelId: string) =>
    requests().get(`/order-form/funnels/${funnelId}/products`),
  upgradeFunnel: (body: LocationAndFunnelParams) =>
    requests().post('/funnel/upgrade', body),
  rollbackUpgradeFunnel: (body: LocationAndFunnelParams) =>
    requests().post('/funnel/upgrade/rollback', body),
  checkForUniqueFunnelUrl: (params: FunnelUniqueUrl) =>
    requests().get(`/lookup/funnel-unique-url`, { params }),
  createStepAndPage: (params: CreateStepAndPage) =>
    requests().post(`/funnel/create-step`, params),
  createPage: (params: CreateStepAndPage) =>
    requests().post(`/page/create-page`, params),
  deleteFunnelPage: id => requests().delete(`/page/funnel-page/${id}`),
  getUniqueFunnelUrl: (domain: string, path: string) =>
    requests().get<{ uniqueUrl: string }>(`/funnel/funnel-url`, {
      params: { domain, path },
    }),
  getUniqueFunnelStepOrPageUrl: (params: FunnelStepOrPageUniqueUrlParams) =>
    requests().get<{ uniqueUrl: string }>(`/funnel/funnel-step-page-url`, {
      params,
    }),
  getCfDownloadUrl: (locationId: string, cfUrl: string) =>
    requests().get<{ html: string }>(`/funnel/cf-download-url/${locationId}`, {
      params: { cfUrl },
    }),
  getRegexRedirects: (params: GetRegexRedirectsParams) =>
    requests().get<RedirectResponse[]>(`lookup/redirect/regex`, {
      params,
    }),
  getBulkRegexRedirects: (query: GetBulkRegexRedirectsParams) => {
    const domains = query.domains.join(',')
    return requests().get<RedirectResponse[]>(`lookup/redirect/regex/bulk`, {
      params: { domains, locationId: query.locationId },
    })
  },
  getSecurityHeaders: (params: LocationAndFunnelParams) => {
    return requests().get<SecurityHeadersResponse>(`funnel/headers`, {
      params,
    })
  },
  createSecurityHeader: (body: UpsertSecurityHeadersParams) => {
    return requests().post(`funnel/headers`, body)
  },
  updateSecurityHeader: (body: UpsertSecurityHeadersParams) => {
    return requests().put(`funnel/headers`, body)
  },
  deleteSecurityHeader: (body: DeleteSecurityHeadersParams) => {
    return requests().post(`funnel/headers/delete`, body)
  },
  updateFunnelAndPage: (body: UpdateFunnelAndPageParams) => {
    return requests().post(`funnel/update-funnel-and-page`, body)
  },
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
  createCustomProductDetailStep: (params: CreateCustomProductDetailStep) =>
    requests().post(`/funnel/create-custom-product-detail-page`, params),
  getMaxEndDate: (params: GetRRuleParams) =>
    requests().post(`/funnel/webinar/max-end-date`, params),
  getRRuleText: (params: GetRRuleParams) =>
    requests().post(`/funnel/webinar/rrule-text`, params),
}
