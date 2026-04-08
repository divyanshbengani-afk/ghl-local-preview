import config from '@/config'
import { requests } from '../../../funnel-website-domains/src/service'
const FORM_SERVICE_URL = `${config?.BASE_FUNNEL_SERVICE_URL}/forms/`

interface GetByLocationId {
  locationId: string
  skip?: number
  limit: number
  type: 'form' | 'folder'
  query?: string
}

export const FormServices = {
  getFormsByLocationId: (params: GetByLocationId) =>
    requests(FORM_SERVICE_URL).get('', { params }),
}
