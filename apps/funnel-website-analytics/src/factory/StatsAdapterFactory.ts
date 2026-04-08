import { BlogStatsAdapter } from '@/adapter/BlogStatsAdapter'
import { ExternalAnalyticsStatsAdapter } from '@/adapter/ExternalAnalyticsStatsAdapter'
import { FormStatsAdapter } from '@/adapter/FormStatsAdapter'
import { FunnelStatsAdapter } from '@/adapter/FunnelStatsAdapter'
import { QrCodeStatsAdapter } from '@/adapter/QrCodeStatsAdapter'
import { SurveyStatsAdapter } from '@/adapter/SurveyStatsAdapter'
import { ANALYTICS_TYPE } from '@/helper/const'
import { StatsAdapterInterface } from '@/interfaces/StatsAdapterInterface'
import { AnalyticsType } from '@/types'

export const StatsAdapterFactory = (
  type: AnalyticsType
): StatsAdapterInterface => {
  // For new Analytics type, add case here
  // create a new stats adapter under services folder and call it here ie: {AnalyticsType}StatsAdapter.ts
  switch (type) {
    case ANALYTICS_TYPE.QR_CODE:
      return new QrCodeStatsAdapter()

    case ANALYTICS_TYPE.FUNNEL:
    case ANALYTICS_TYPE.WEBSITE:
    case ANALYTICS_TYPE.WEBINAR:
    default:
      return new FunnelStatsAdapter()

    case ANALYTICS_TYPE.FORM:
      return new FormStatsAdapter()

    case ANALYTICS_TYPE.SURVEY:
      return new SurveyStatsAdapter()

    case ANALYTICS_TYPE.BLOG:
      return new BlogStatsAdapter()

    case ANALYTICS_TYPE.EXTERNAL_ANALYTICS:
      return new ExternalAnalyticsStatsAdapter()
  }
}
