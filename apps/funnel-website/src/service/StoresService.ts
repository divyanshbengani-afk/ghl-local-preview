import config from '@/config'
import { requests } from '.'

export const StoresServices = {
  getStoreStatus: params =>
    requests(config.STORES_SERVICE_URL).get(
      `/setup/progress?altId=${params.altId}&altType=${params.altType}`
    ),

  updateStoreSetupStatus: params =>
    requests(config.STORES_SERVICE_URL).put(`/setup/progress`, params),
}
