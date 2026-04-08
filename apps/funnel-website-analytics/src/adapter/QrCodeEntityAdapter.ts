import {
  EntityAdapterInterface,
  GetItemByIdEntityAdapterParams,
  GetItemsEntityAdapterParams,
} from '@/interfaces/EntityAdapterInterface'
import { QrCodeService } from '@/service/QrCodeService'

export class QrCodeEntityAdapter implements EntityAdapterInterface {
  async getItems(params: GetItemsEntityAdapterParams) {
    const response = await QrCodeService.getQrCodesList({
      locationId: params.locationId,
      limit: params.limit,
      skip: params.offset,
      name: params.name,
    })
    return {
      count: response.data?.total || 0,
      items: response.data?.records || [],
    }
  }

  async getItemById(params: GetItemByIdEntityAdapterParams) {
    const response = await QrCodeService.getQrCodeById({
      locationId: params.locationId,
      qrCodeId: params.id,
    })
    return response.data.data
  }
}
