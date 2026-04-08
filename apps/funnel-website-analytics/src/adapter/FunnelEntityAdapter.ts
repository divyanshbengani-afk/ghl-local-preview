import {
  EntityAdapterInterface,
  GetItemByIdEntityAdapterParams,
  GetItemsEntityAdapterParams,
} from '@/interfaces/EntityAdapterInterface'
import { FunnelsServices } from '../service/FunnelServices'

export class FunnelEntityAdapter implements EntityAdapterInterface {
  async getItems(params: GetItemsEntityAdapterParams) {
    const response = await FunnelsServices.getFunnels(params)
    return {
      count: response.data?.count || 0,
      items: response.data?.funnels || [],
    }
  }

  async getItemById(params: GetItemByIdEntityAdapterParams) {
    const response = await FunnelsServices.getFunnelById(params)
    return response.data.data
  }
}
