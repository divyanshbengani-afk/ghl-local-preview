import {
  GetCountAdapterParams,
  GetCountStatsGraphAdapterParams,
  GetCountStatsListAdapterParams,
  StatsAdapterInterface,
} from '@/interfaces/StatsAdapterInterface'
import { FormStatsService } from '@/service/FormStatsService'
import { useFilters } from '@/store'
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

export class SurveyStatsAdapter implements StatsAdapterInterface {
  async getCount(params: GetCountAdapterParams) {
    {
      const adaptedParams: any = {
        ...params,
        mediumId: params.entityId,
        medium: 'survey',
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
      medium: 'survey',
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
    const filterStore = useFilters()
    const columnsHeading = [
      {
        titleKey: 'stats.survey.surveyName',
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
          let surveyFormattedCount = row.count || '-'
          if (params.eventType === 'average_time') {
            surveyFormattedCount = dayjs
              .duration(row.count, 'seconds')
              .format('mm:ss')
          } else if (params.eventType === 'completion_rate') {
            surveyFormattedCount = `${(row.count * 100).toFixed(2)}%`
          }

          return h(
            UITextSmMedium,
            {
              class: filterStore.entityId ? 'w-[400px]' : '',
            },
            {
              default: () => surveyFormattedCount,
            }
          )
        },
      },
    ]

    const mediumId = filterStore.entityId ?? undefined
    if (mediumId) {
      params.eventType = 'total_views'

      columnsHeading[0].titleKey = 'stats.survey.slideView'
      columnsHeading.splice(1, 1)
      columnsHeading[1].titleKey = 'stats.survey.views'

      columnsHeading.push({
        titleKey: 'stats.survey.dropOff',
        key: 'dropOffValue',
        render(row) {
          return h(
            UITextSmMedium,
            {
              class:
                'flex items-center justify-center bg-error-50 p-2 rounded-full shadow-md',
              style: 'max-width: fit-content',
            },
            [
              h(
                'div',
                {
                  class:
                    'bg-white text-error-700 rounded-l-full px-2 py-1 flex items-center justify-center',
                  style: 'min-width: 40px;',
                },
                row.dropOffValue || '-'
              ),
              h(
                'div',
                {
                  class:
                    'bg-error-50 text-error-700 rounded-r-full px-2 py-1 flex items-center justify-center',
                  style: 'min-width: 40px;',
                },
                row.dropOffRate || '-'
              ),
            ]
          )
        },
      })
    }
    const response = await FormStatsService.getFormStatsList({
      locationId: params.locationId,
      fromDate: params.fromDate,
      toDate: params.toDate,
      limit: params.limit,
      skip: params.offset,
      eventType: params.eventType || 'total_views',
      medium: 'survey',
      mediumId,
    })

    return {
      columnsHeading,
      count: response?.data?.total || 0,
      list: response?.data?.list || [],
    }
  }
}
