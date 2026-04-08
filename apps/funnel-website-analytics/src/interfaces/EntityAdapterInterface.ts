import { AnalyticsType } from '@/types'

export type GetItemsEntityAdapterParams = {
  locationId: string
  name: string
  offset: number
  limit: number
  type: AnalyticsType
}

export type GetItemByIdEntityAdapterParams = {
  id: string
  locationId: string
}

export interface EntityAdapterInterface {
  getItems(
    params: GetItemsEntityAdapterParams
  ): Promise<{ count: number; items: any[] }>
  getItemById(params: GetItemByIdEntityAdapterParams): Promise<any>
}
