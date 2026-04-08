import {
  EntityAdapterInterface,
  GetItemByIdEntityAdapterParams,
  GetItemsEntityAdapterParams,
} from '@/interfaces/EntityAdapterInterface'
import { SurveyService } from '@/service/SurveyService'

export class SurveyEntityAdapter implements EntityAdapterInterface {
  async getItems(params: GetItemsEntityAdapterParams) {
    const requestParams: any = {
      locationId: params.locationId,
      limit: params.limit,
      skip: params.offset,
      type: 'survey',
    }

    if (params.name) {
      requestParams.query = params.name
    }

    const response = await SurveyService.getSurveysList(requestParams)
    return {
      count: response.data?.total || 0,
      items: response.data?.surveys || [],
    }
  }

  async getItemById(params: GetItemByIdEntityAdapterParams) {
    const response = await SurveyService.getSurveyById({
      locationId: params.locationId,
      surveyId: params.id,
    })
    return response.data.data
  }
}
