import {
  GetCountAdapterParams,
  GetCountStatsGraphAdapterParams,
  GetCountStatsListAdapterParams,
  StatsAdapterInterface,
} from '@/interfaces/StatsAdapterInterface'
import { QrCodeStatsService } from '@/service/QrCodeStatsService'
import { UITextSmMedium } from '@platform-ui/ghl-ui'
import { h } from 'vue'

export class QrCodeStatsAdapter implements StatsAdapterInterface {
  async getCount(params: GetCountAdapterParams) {
    const { locationId, fromDate, toDate, eventType, entityId } = params

    const response = await QrCodeStatsService.getQrStatsCount({
      locationId,
      fromDate,
      toDate,
      eventType,
      qrCodeId: entityId,
      unique: params.unique,
    })

    return {
      count:
        params.eventType === 'sale'
          ? response?.data?.saleValue || 0
          : response?.data?.totalCount || 0,
    }
  }

  async getCountStatsGraph(params: GetCountStatsGraphAdapterParams) {
    const adaptedParams = { ...params, qrCodeId: params.entityId }
    delete adaptedParams.entityId
    const response = await QrCodeStatsService.getQrStatsStatsGraph(
      adaptedParams
    )
    return response.data
  }

  async getCountStatsList(params: GetCountStatsListAdapterParams) {
    const columnsHeading = [
      {
        titleKey: 'stats.qr.name',
        key: 'name',
        render(row) {
          return h(
            UITextSmMedium,
            {
              class: 'w-[400px]',
            },
            {
              default: () => row.name || '-',
            }
          )
        },
      },
      {
        titleKey: 'stats.qr.type',
        key: 'type',
        render(row) {
          return h(
            UITextSmMedium,
            {},
            {
              default: () => row.type || '-',
            }
          )
        },
      },
      {
        titleKey: 'stats.qr.totalScans',
        key: 'total',
        render(row) {
          return h(
            UITextSmMedium,
            {},
            {
              default: () => row.total || '-',
            }
          )
        },
      },
    ]

    const response = await QrCodeStatsService.getQrStatsList({
      locationId: params.locationId,
      fromDate: params.fromDate,
      toDate: params.toDate,
      limit: params.limit,
      skip: params.offset,
    })

    return {
      columnsHeading,
      count: response?.data?.total || 0,
      list: response?.data?.list || [],
    }
  }
}
