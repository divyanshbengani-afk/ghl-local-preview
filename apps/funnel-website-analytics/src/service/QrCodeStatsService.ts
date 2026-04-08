import config from '@/config'
import { EventType } from '@/types'
import { requests } from '.'

const QRCODE_SERVER_URL = config?.QRCODE_SERVER_URL

interface GetQrStatsCountParams {
  locationId: string
  qrCodeId: string
  fromDate: string
  toDate: string
  eventType: EventType
  unique?: boolean
}

interface GetQrStatsGraphParams {
  locationId: string
  qrCodeId: string
  fromDate: string
  toDate: string
  eventType: EventType
  unique: boolean
}

interface GetQrStatsListParams {
  locationId: string
  fromDate: string
  toDate: string
  limit: number
  skip: number
}

const statsCountApiMapper = {
  qr_scan: '/count',
}

export const QrCodeStatsService = {
  getQrStatsCount: (params: GetQrStatsCountParams) =>
    requests(QRCODE_SERVER_URL).get(
      `/stats${statsCountApiMapper[params.eventType]}`,
      {
        params,
      }
    ),
  getQrStatsStatsGraph: (params: GetQrStatsGraphParams) =>
    requests(QRCODE_SERVER_URL).get('/stats/graph/data', { params }),

  getQrStatsList: (params: GetQrStatsListParams) => {
    return requests(QRCODE_SERVER_URL).get('/stats/list', { params })
  },
}
