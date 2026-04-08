import config from '@/config'
import { FUNNEL_TYPE } from '@/types'
import { requests } from '.'

interface Tracker {
  _id: string
  locationId: string
  funnelId: string
  name: string
  type: string
  pageId: string
  stepId: string
  deleted: boolean
  status: string
  message: string
  completedAt: Date
  percentage: number
}

interface TrackerResponse {
  tracker: Tracker
}

interface GeneratePageUsingAIParams {
  locationId: string
  name: string
  niche: string
  usecase: string
  type: FUNNEL_TYPE
  tone: string
  parentId?: string
}

interface AltIdParams {
  altId: string
  altType: 'LOCATION' | 'COMPANY'
}

interface LocationIdParams {
  locationId: string
}

interface StatusCountParams extends LocationIdParams {
  status: string
}

interface RebellingConfigResponse {
  message: string
  success: boolean
  data: RebellingResponseData[]
}

interface TrackerParams {
  locationId: string
}

export interface Config {
  markup: number
  enabled: boolean
  basePrice: number
  optIn: boolean
}
interface RebellingResponseData {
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

export const FunnelAIServices = {
  generate: (params: GeneratePageUsingAIParams) =>
    requests(config.FUNNEL_AI_SERVICE_URL).post<TrackerResponse>(
      `/page/generate`,
      params
    ),
  track: (id: string, params: TrackerParams) =>
    requests(config.FUNNEL_AI_SERVICE_URL).get<TrackerResponse>(
      `/tracker/${id}`,
      { params }
    ),
  getCountByStatus: (params: StatusCountParams) =>
    requests(config.FUNNEL_AI_SERVICE_URL).get(`/tracker/count`, { params }),
  checkForResellingBillingPlan: (
    entityId: string,
    entityType: string,
    companyId: string
  ) => {
    return requests(config.REBILLING_SERVICE_URL).get<RebellingConfigResponse>(
      `/billing-config/${entityType}/${entityId}/funnelAI`,
      { params: { companyId, optIn: true } }
    )
  },
}
