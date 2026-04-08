import config from '@/config'
import { EventType } from '@/types'
import { requests } from '.'

const FORM_SERVER_URL = config?.FORM_SERVER_URL

interface GetQrStatsCountParams {
  locationId: string
  qrCodeId: string
  fromDate: string
  toDate: string
  eventType: EventType
  unique?: boolean
}

interface GetFormSurveyGraphParams {
  locationId: string
  mediumId: string
  fromDate: string
  toDate: string
  eventType: EventType
  medium: string
}

interface GetQrStatsListParams {
  locationId: string
  fromDate: string
  toDate: string
  limit: number
  skip: number
  eventType: EventType
  medium: string
  mediumId?: string
}

export const FormStatsService = {
  getFormStatsCount: (params: GetQrStatsCountParams) =>
    requests(FORM_SERVER_URL).get(`/stats/count`, {
      params,
    }),
  getFormStatsGraph: (params: GetFormSurveyGraphParams) =>
    requests(FORM_SERVER_URL).get('/graph/data', { params }),

  getFormStatsList: (params: GetQrStatsListParams) => {
    return requests(FORM_SERVER_URL).get('/stats/list', { params })
  },
}
