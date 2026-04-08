import config from '@/config'
import { requests } from '.'

const FORM_SERVER_URL = config?.FORM_SERVER_URL

export type GetFormsParams = {
  limit?: number
  skip?: number
  locationId: string
  query?: string
  type: string
}

export type GetFormApiParamsType = {
  locationId: string
  formId: string
}

export const FormService = {
  getFormsList: (params: GetFormsParams) => {
    return requests(FORM_SERVER_URL).get('/', { params })
  },

  getFormById: (params: GetFormApiParamsType): Promise<any> =>
    requests(FORM_SERVER_URL).get(
      `${params.formId}/?locationId=${params.locationId}`
    ),
}
