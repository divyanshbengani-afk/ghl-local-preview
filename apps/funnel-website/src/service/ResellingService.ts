import config from '@/config'
import { requests } from '.'

interface Subscription {
  subscriptionId: string
  quantity: number
  amount: number
  currency: string
  paymentStatus: string
  productCode: string
  purchaseStyle: string
}

export const ResellingService = {
  getLocationSubscription: (locationId: string) =>
    requests(config.RESELLING_SERVICE_URL).get<Subscription[]>(
      `/subscription/location/${locationId}?productCode=AI_EMPLOYEE`
    ),
}
