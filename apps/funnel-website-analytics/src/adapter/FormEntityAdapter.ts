import {
  EntityAdapterInterface,
  GetItemByIdEntityAdapterParams,
  GetItemsEntityAdapterParams,
} from '@/interfaces/EntityAdapterInterface'
import { FormService } from '@/service/FormService'

export class FormEntityAdapter implements EntityAdapterInterface {
  async getItems(params: GetItemsEntityAdapterParams) {
    const requestParams: any = {
      locationId: params.locationId,
      limit: params.limit,
      skip: params.offset,
      type: 'form',
    }

    if (params.name) {
      requestParams.query = params.name
    }

    const response = await FormService.getFormsList(requestParams)
    return {
      count: response.data?.total || 0,
      items: response.data?.forms || [],
    }
  }

  async getItemById(params: GetItemByIdEntityAdapterParams) {
    const response = await FormService.getFormById({
      locationId: params.locationId,
      formId: params.id,
    })
    return response.data.data
  }
}
