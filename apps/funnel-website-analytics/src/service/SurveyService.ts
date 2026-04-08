import config from '@/config'
import { requests } from '.'

const SURVEY_SERVER_URL = config?.SURVEY_SERVER_URL

export type GetSurveysParams = {
  limit?: number
  skip?: number
  locationId: string
  query?: string
  type: string
}

export type GetSurveyApiParamsType = {
  locationId: string
  surveyId: string
}

export const SurveyService = {
  getSurveysList: (params: GetSurveysParams) => {
    return requests(SURVEY_SERVER_URL).get('/', { params })
  },

  getSurveyById: (params: GetSurveyApiParamsType): Promise<any> =>
    requests(SURVEY_SERVER_URL).get(
      `${params.surveyId}/?locationId=${params.locationId}`
    ),
}
