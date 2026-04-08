export enum PROVIDER {
  FACEBOOK = 'facebook',
  // Add other providers here
}

export enum ALLOWED_EVENT_LIST {
  PAGE_VIEW = 'page_view',
  ORDER_FORM = 'order_form',
  VIEW_CONTENT = 'view_content',
  INITIATE_CHECKOUT = 'initiate_checkout',
  ADD_PAYMENT_INFO = 'add_payment_info',
  PURCHASE = 'purchase',
}

export const getEventMappingLabel = (
  t: (key: string) => string
): Record<ALLOWED_EVENT_LIST, string> => ({
  [ALLOWED_EVENT_LIST.PAGE_VIEW]: t('event.onPageView'),
  [ALLOWED_EVENT_LIST.ORDER_FORM]: t('event.onOrderForm'),
  [ALLOWED_EVENT_LIST.VIEW_CONTENT]: t('event.onViewContent'),
  [ALLOWED_EVENT_LIST.INITIATE_CHECKOUT]: t('event.onInitiateCheckout'),
  [ALLOWED_EVENT_LIST.ADD_PAYMENT_INFO]: t('event.onAddPaymentInfo'),
  [ALLOWED_EVENT_LIST.PURCHASE]: t('event.onPurchase'),
})

export enum LEVEL {
  FUNNEL = 'funnel',
  WEBSITE = 'website',
  PAGES = 'pages',
}

export interface CreateEventPayload {
  locationId: string
  funnelId: string
  level: LEVEL
  provider: PROVIDER
  pageIds?: string[]
  type: string
  events: ALLOWED_EVENT_LIST[]
  conversionEnabled: boolean
  pixelId: string
  accessToken: string
}

export interface UpdateEventPayload {
  level?: LEVEL
  pageIds?: string[]
  events?: ALLOWED_EVENT_LIST[]
  type?: string
  pixelId?: string
  conversionEnabled?: boolean
  accessToken?: string
}

export interface EventResponse extends CreateEventPayload {
  _id: string
}
