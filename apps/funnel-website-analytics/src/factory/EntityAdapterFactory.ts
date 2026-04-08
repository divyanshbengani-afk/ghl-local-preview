import { ANALYTICS_TYPE } from '@/helper/const'

import { BlogEntityAdapter } from '@/adapter/BlogEntityAdapter'
import { ExternalAnalyticsEntityAdapter } from '@/adapter/ExternalAnalyticsEntityAdapter'
import { FormEntityAdapter } from '@/adapter/FormEntityAdapter'
import { FunnelEntityAdapter } from '@/adapter/FunnelEntityAdapter'
import { QrCodeEntityAdapter } from '@/adapter/QrCodeEntityAdapter'
import { SurveyEntityAdapter } from '@/adapter/SurveyEntityAdapter'
import { EntityAdapterInterface } from '@/interfaces/EntityAdapterInterface'
import { AnalyticsType } from '@/types'

export const EntityAdapterFactory = (
  type: AnalyticsType
): EntityAdapterInterface => {
  switch (type) {
    //  For new Analytics type, add case here
    // create a new adapter under services folder and call it here ie: {AnalyticsType}EntityAdapter.ts

    case ANALYTICS_TYPE.QR_CODE:
      return new QrCodeEntityAdapter()

    case ANALYTICS_TYPE.FUNNEL:
    case ANALYTICS_TYPE.WEBSITE:
    default:
      return new FunnelEntityAdapter()

    case ANALYTICS_TYPE.FORM:
      return new FormEntityAdapter()

    case ANALYTICS_TYPE.SURVEY:
      return new SurveyEntityAdapter()

    case ANALYTICS_TYPE.BLOG:
      return new BlogEntityAdapter()

    case ANALYTICS_TYPE.EXTERNAL_ANALYTICS:
      return new ExternalAnalyticsEntityAdapter()
  }
}
