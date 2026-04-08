import config from '@/config'
import { requests } from '.'

export const PaymentServices = {
  findStripeIntegration: (params: { location_id: string }) =>
    requests(config.PAYMENT_SERVICE_URL).get<{ data: { locationStripeKeys } }>(
      `/integrations/stripe/`,
      {
        params,
      }
    ),
  getDefaultPaymentProvider: params =>
    requests(config.PAYMENT_SERVICE_URL).get(
      `/integrations/provider/default/public?with=express-checkout`,
      {
        params,
      }
    ),
  getTransactions: params =>
    requests(config.PAYMENT_SERVICE_URL).get(`/transactions/`, {
      params,
    }),
}
