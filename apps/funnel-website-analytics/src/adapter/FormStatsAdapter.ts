import {
  GetCountAdapterParams,
  GetCountStatsGraphAdapterParams,
  GetCountStatsListAdapterParams,
  StatsAdapterInterface,
} from '@/interfaces/StatsAdapterInterface'
import { FormStatsService } from '@/service/FormStatsService'
import { UITextSmMedium } from '@platform-ui/ghl-ui'
import dayjs from 'dayjs'
import duration from 'dayjs/plugin/duration'
import { h } from 'vue'

dayjs.extend(duration)

const getTitleKey = (titleKey: string) => {
  switch (titleKey) {
    case 'total_views':
      return 'total_views'
    case 'responses':
      return 'responses'
    case 'average_time':
      return 'average_time'
    case 'completion_rate':
      return 'completion_rate'
    default:
      return titleKey
  }
}

export class FormStatsAdapter implements StatsAdapterInterface {
  async getCount(params: GetCountAdapterParams) {
    {
      const adaptedParams: any = {
        ...params,
        mediumId: params.entityId,
        medium: 'form',
      }
      delete adaptedParams.entityId
      delete adaptedParams.unique
      delete adaptedParams.type
      const response = await FormStatsService.getFormStatsCount(adaptedParams)
      return { count: response?.data || 0 }
    }
  }

  async getCountStatsGraph(params: GetCountStatsGraphAdapterParams) {
    const adaptedParams: any = {
      ...params,
      mediumId: params.entityId,
      medium: 'form',
    }
    if (!adaptedParams.eventType) {
      adaptedParams.eventType = 'total_views'
    }
    delete adaptedParams.entityId
    delete adaptedParams.unique
    delete adaptedParams.type
    const response = await FormStatsService.getFormStatsGraph(adaptedParams)
    return response?.data
  }

  async getCountStatsList(params: GetCountStatsListAdapterParams) {
    const columnsHeading = [
      {
        titleKey: 'stats.form.formName',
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
        titleKey: 'stats.form.lastUpdated',
        key: 'lastUpdated',
        render(row) {
          return h(
            UITextSmMedium,
            {
              class: 'w-[400px]',
            },
            {
              default: () => row.lastUpdated || '-',
            }
          )
        },
      },
      {
        titleKey: getTitleKey(params.eventType),
        key: 'count',
        render(row) {
          let formattedCount = row.count || '-'
          if (params.eventType === 'average_time') {
            formattedCount = dayjs
              .duration(row.count, 'seconds')
              .format('mm:ss')
          } else if (params.eventType === 'completion_rate') {
            formattedCount = `${(row.count * 100).toFixed(2)}%`
          }

          return h(
            UITextSmMedium,
            {},
            {
              default: () => formattedCount,
            }
          )
        },
      },
    ]

    const response = await FormStatsService.getFormStatsList({
      locationId: params.locationId,
      fromDate: params.fromDate,
      toDate: params.toDate,
      limit: params.limit,
      skip: params.offset,
      eventType: params.eventType || 'total_views',
      medium: 'form',
    })

    return {
      columnsHeading,
      count: response?.data?.total || 0,
      list: response?.data?.list || [],
    }
  }
}
