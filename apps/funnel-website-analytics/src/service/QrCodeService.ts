import config from '@/config'
import { requests } from '.'

const QRCODE_SERVER_URL = config?.QRCODE_SERVER_URL

export type GetQrCodesParams = {
  name?: string
  limit?: number
  skip?: number
  locationId: string
}

export type GetQrcodeApiParamsType = {
  locationId: string
  qrCodeId: string
}

export const QrCodeService = {
  getQrCodesList: (params: GetQrCodesParams) => {
    return requests(QRCODE_SERVER_URL).get('', { params })
  },

  getQrCodeById: (params: GetQrcodeApiParamsType): Promise<any> =>
    requests(QRCODE_SERVER_URL).get(
      `${params.qrCodeId}?locationId=${params.locationId}`
    ),
}
