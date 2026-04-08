export interface Product {
  earningsPerPageViewAll: number
  id: string
  is_deleted: boolean
  key: string
  name: string
  optinsAll: number
  pageViewsAll: number
  quantity: number
  recurringCount: number
  recurringValue: number
  saleCount: number
  saleRate: number
  saleValue: number
  type: string
  uniqueSaleCount: number
}

export interface PageStat {
  bumpProducts: any
  earningsPerPageViewAll: number
  earningsPerPageViewUnique: number
  is_control: boolean
  is_deleted: boolean
  key: string
  name: string
  optinsAll: number
  optinsRate: number
  pageId: string
  pageViewsAll: number
  pageViewsUnique: number
  page_index: number
  products: any
  quantity: number
  recurringCount: number
  recurringValue: number
  saleCount: number
  saleRate: number
  saleValue: number
  stepId: string
  type: string
  uniqueSaleCount: number
  updated_ms: string
}

export interface Stats {
  earningsPerPageViewAll: number
  earningsPerPageViewUnique: number
  funnelStepName: string
  key: string
  optinsAll: number
  optinsRate: number
  pageStats: PageStat[]
  pageViewsAll: number
  pageViewsUnique: number
  quantity: number
  saleCount: number
  saleRate: number
  saleValue: number
  stepId: string
  type: string
}

interface Quantity {
  allowMultiple: boolean
  max: number
}

export interface StepProducts {
  authorizeAmount: number
  bumpProduct: boolean
  createdAt: string
  deleted: boolean
  displayText: string
  funnel: string
  locationId: string
  name: string
  quantity: Quantity
  step: string
  updatedAt: string
}
