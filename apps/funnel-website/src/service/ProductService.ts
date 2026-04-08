import config from '@/config'
import { requests } from '.'

interface ListProducts {
  locationId: string

  parentId?: string

  limit: number

  offset?: number

  search?: string

  includedInStore?: boolean

  availableInStore?: boolean

  storeId?: string

  projectMinimalFields?: boolean

  productIds?: string[]
}

interface ListPublicProducts {
  locationId: string
  storeId: string
  limit: number
  offset: number
  sortOrder?: string
  sortField?: string
  prioritizeAvailable?: boolean
  productIds?: string
  q?: string
}

export const ProductServices = {
  listProducts: (params: ListProducts) =>
    requests(config.PRODUCT_SERVICE_URL).get(`/`, { params }),
  listPublicProducts: (params: ListPublicProducts) =>
    requests(config.PRODUCT_SERVICE_URL).get(`/public`, { params }),
  getStripePlans: params =>
    requests(config.PRODUCT_SERVICE_URL).get(`/stripe-plans`, {
      params,
    }),
}
