import config from '@/config'
import { requests } from '.'

const TEMPLATE_SERVICE_URL = config?.TEMPLATE_SERVICE_URL

export interface TemplateSettingResponse {
  _id: string
  companyId: string
  accessEnabled: boolean
  createdAt: string
  meta: Meta
  updatedAt: string
}

export interface LoadTemplateParams {
  templateId: string
  locationId: string
  product: string
  parentId: string
  extras?: Record<string, any>
}

export interface Meta {
  createdBy: string
  lastUpdatedBy: string
}

export const TemplateService = {
  getTemplateSettings: (companyId: string) =>
    requests(TEMPLATE_SERVICE_URL).get<TemplateSettingResponse>(
      `/template-settings/${companyId}`
    ),
  loadTemplate: (params: LoadTemplateParams) =>
    requests(TEMPLATE_SERVICE_URL).post<TemplateSettingResponse>(
      `/template/load`,
      params
    ),
}
