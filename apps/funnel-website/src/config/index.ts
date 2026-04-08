const override = false
interface Config {
  [key: string]: {
    BASE_URL: string
    FUNNEL_SERVICE_URL: string
    STATS_SERVICE_URL: string
    LOCATION_SERVICE_URL: string
    FUNNEL_SHARE_URL: string
    TEMPLATE_SERVICE_URL: string
    PAYMENT_SERVICE_URL: string
    PRODUCT_SERVICE_URL: string
    companyIdForManagingTemplates: string
    DOMAIN_SERVICE_URL: string
    mode: 'development' | 'staging' | 'beta' | 'production' | 'interop'
    BASE_FUNNEL_SERVICE_URL: string
    CHAT_WIDGET_SERVICE_URL: string
    FUNNEL_AI_SERVICE_URL: string
    REBILLING_SERVICE_URL: string
    RESELLING_SERVICE_URL: string
    WEBINAR_WORKFLOW_RECIPE_ID: string
    DOMAIN_RESELLING_SERVICE_URL?: string
    STORES_SERVICE_URL: string
    IMAGE_SERVICE_URL: string
    STORE_PRE_BUILT_TEMPLATE_ID: string
  }
}
const config: Config = {
  development: {
    BASE_URL: 'https://highlevel-staging.appspot.com',
    BASE_FUNNEL_SERVICE_URL: 'https://staging.backend.leadconnectorhq.com',
    FUNNEL_SERVICE_URL: 'https://staging.backend.leadconnectorhq.com/funnels',
    FUNNEL_AI_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/funnel-ai',
    DOMAIN_RESELLING_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/domains',
    STATS_SERVICE_URL: 'https://staging.backend.leadconnectorhq.com/stats',
    CHAT_WIDGET_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/chat-widget',
    LOCATION_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/locations',
    FUNNEL_SHARE_URL: 'http://localhost:8080/funnels/share',
    DOMAIN_SERVICE_URL: 'https://staging.backend.leadconnectorhq.com/domain',
    TEMPLATE_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/templates',
    PAYMENT_SERVICE_URL: 'https://staging.backend.leadconnectorhq.com/payments',
    PRODUCT_SERVICE_URL: 'https://staging.backend.leadconnectorhq.com/products',
    companyIdForManagingTemplates: 'eejDKnO8OMdu5q4F7rMB',
    REBILLING_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/saas-billing-v2',
    WEBINAR_WORKFLOW_RECIPE_ID: 'c0058c7d-bd8c-4cea-81f7-d483f8ae2a36',
    RESELLING_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/reselling',
    STORES_SERVICE_URL: 'https://staging.backend.leadconnectorhq.com/store',
    IMAGE_SERVICE_URL: 'https://images-staging.leadconnectorhq.com',
    mode: 'development',
    STORE_PRE_BUILT_TEMPLATE_ID: '6886e9d3e54bd47bf2fbb11b',
  },
  staging: {
    BASE_URL: 'https://highlevel-staging.appspot.com',
    BASE_FUNNEL_SERVICE_URL: 'https://staging.backend.leadconnectorhq.com',
    FUNNEL_AI_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/funnel-ai',
    DOMAIN_RESELLING_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/domains',
    FUNNEL_SERVICE_URL: 'https://staging.backend.leadconnectorhq.com/funnels',
    STATS_SERVICE_URL: 'https://staging.backend.leadconnectorhq.com/stats',
    CHAT_WIDGET_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/chat-widget',
    LOCATION_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/locations',
    FUNNEL_SHARE_URL: 'https://affiliate-dot-highlevel-staging.appspot.com',
    DOMAIN_SERVICE_URL: 'https://staging.backend.leadconnectorhq.com/domain',
    TEMPLATE_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/templates',
    PAYMENT_SERVICE_URL: 'https://staging.backend.leadconnectorhq.com/payments',
    PRODUCT_SERVICE_URL: 'https://staging.backend.leadconnectorhq.com/products',
    companyIdForManagingTemplates: 'eejDKnO8OMdu5q4F7rMB',
    REBILLING_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/saas-billing-v2',
    RESELLING_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/reselling',
    WEBINAR_WORKFLOW_RECIPE_ID: 'c0058c7d-bd8c-4cea-81f7-d483f8ae2a36',
    STORES_SERVICE_URL: 'https://staging.backend.leadconnectorhq.com/store',
    IMAGE_SERVICE_URL: 'https://images-staging.leadconnectorhq.com',
    mode: 'staging',
    STORE_PRE_BUILT_TEMPLATE_ID: '6886e9d3e54bd47bf2fbb11b',
  },
  beta: {
    BASE_URL: 'https://beta-dot-highlevel-backend.appspot.com',
    BASE_FUNNEL_SERVICE_URL: 'https://backend.leadconnectorhq.com',
    FUNNEL_SERVICE_URL: 'https://backend.leadconnectorhq.com/funnels',
    FUNNEL_AI_SERVICE_URL: 'https://backend.leadconnectorhq.com/funnel-ai',
    DOMAIN_RESELLING_SERVICE_URL: 'https://backend.leadconnectorhq.com/domains',
    STATS_SERVICE_URL: 'https://backend.leadconnectorhq.com/stats',
    CHAT_WIDGET_SERVICE_URL: 'https://backend.leadconnectorhq.com/chat-widget',
    LOCATION_SERVICE_URL: 'https://backend.leadconnectorhq.com/locations',
    DOMAIN_SERVICE_URL: 'https://backend.leadconnectorhq.com/domain',
    FUNNEL_SHARE_URL: 'https://affiliates.gohighlevel.com',
    TEMPLATE_SERVICE_URL: 'https://backend.leadconnectorhq.com/templates',
    PAYMENT_SERVICE_URL: 'https://backend.leadconnectorhq.com/payments',
    PRODUCT_SERVICE_URL: 'https://backend.leadconnectorhq.com/products',
    companyIdForManagingTemplates: 'pfpm9iFi4k5yvjnstXWU',
    REBILLING_SERVICE_URL:
      'https://backend.leadconnectorhq.com/saas-billing-v2',
    RESELLING_SERVICE_URL: 'https://backend.leadconnectorhq.com/reselling',
    WEBINAR_WORKFLOW_RECIPE_ID: '5c1dabb4-d31d-46dd-b455-fdcf719560b3',
    STORES_SERVICE_URL: 'https://backend.leadconnectorhq.com/store',
    IMAGE_SERVICE_URL: 'https://images.leadconnectorhq.com',
    mode: 'beta',
    STORE_PRE_BUILT_TEMPLATE_ID: '6841a9953740196dc6e4031a',
  },
  production: {
    BASE_URL: 'https://api.leadconnectorhq.com',
    BASE_FUNNEL_SERVICE_URL: 'https://backend.leadconnectorhq.com',
    FUNNEL_AI_SERVICE_URL: 'https://backend.leadconnectorhq.com/funnel-ai',
    FUNNEL_SERVICE_URL: 'https://backend.leadconnectorhq.com/funnels',
    CHAT_WIDGET_SERVICE_URL: 'https://backend.leadconnectorhq.com/chat-widget',
    STATS_SERVICE_URL: 'https://backend.leadconnectorhq.com/stats',
    DOMAIN_SERVICE_URL: 'https://backend.leadconnectorhq.com/domain',
    LOCATION_SERVICE_URL: 'https://backend.leadconnectorhq.com/locations',
    FUNNEL_SHARE_URL: 'https://affiliates.gohighlevel.com',
    TEMPLATE_SERVICE_URL: 'https://backend.leadconnectorhq.com/templates',
    DOMAIN_RESELLING_SERVICE_URL: 'https://backend.leadconnectorhq.com/domains',
    PAYMENT_SERVICE_URL: 'https://backend.leadconnectorhq.com/payments',
    PRODUCT_SERVICE_URL: 'https://backend.leadconnectorhq.com/products',
    RESELLING_SERVICE_URL: 'https://backend.leadconnectorhq.com/reselling',
    companyIdForManagingTemplates: 'pfpm9iFi4k5yvjnstXWU',
    REBILLING_SERVICE_URL:
      'https://backend.leadconnectorhq.com/saas-billing-v2',
    WEBINAR_WORKFLOW_RECIPE_ID: '5c1dabb4-d31d-46dd-b455-fdcf719560b3',
    STORES_SERVICE_URL: 'https://backend.leadconnectorhq.com/store',
    IMAGE_SERVICE_URL: 'https://images.leadconnectorhq.com',
    mode: 'production',
    STORE_PRE_BUILT_TEMPLATE_ID: '6841a9953740196dc6e4031a',
  },
  interop: {
    BASE_URL: 'https://highlevel-staging.appspot.com',
    BASE_FUNNEL_SERVICE_URL: 'https://interop.services.leadconnectorhq.com',
    FUNNEL_AI_SERVICE_URL:
      'https://interop.services.leadconnectorhq.com/funnel-ai',
    FUNNEL_SERVICE_URL: 'https://interop.services.leadconnectorhq.com/funnels',
    CHAT_WIDGET_SERVICE_URL:
      'https://interop.services.leadconnectorhq.com/chat-widget',
    STATS_SERVICE_URL: 'https://interop.services.leadconnectorhq.com/stats',
    DOMAIN_SERVICE_URL: 'https://interop.services.leadconnectorhq.com/domain',
    LOCATION_SERVICE_URL:
      'https://interop.services.leadconnectorhq.com/locations',
    FUNNEL_SHARE_URL: 'https://affiliates.gohighlevel.com',
    TEMPLATE_SERVICE_URL:
      'https://interop.services.leadconnectorhq.com/templates',
    DOMAIN_RESELLING_SERVICE_URL:
      'https://interop.services.leadconnectorhq.com/domains',
    PAYMENT_SERVICE_URL:
      'https://interop.services.leadconnectorhq.com/payments',
    PRODUCT_SERVICE_URL:
      'https://interop.services.leadconnectorhq.com/products',
    RESELLING_SERVICE_URL:
      'https://interop.services.leadconnectorhq.com/reselling',
    companyIdForManagingTemplates: 'pfpm9iFi4k5yvjnstXWU',
    REBILLING_SERVICE_URL:
      'https://interop.services.leadconnectorhq.com/saas-billing-v2',
    WEBINAR_WORKFLOW_RECIPE_ID: '5c1dabb4-d31d-46dd-b455-fdcf719560b3',
    STORES_SERVICE_URL: 'https://interop.services.leadconnectorhq.com/store',
    IMAGE_SERVICE_URL: 'https://images-staging.leadconnectorhq.com',
    mode: 'interop',
    STORE_PRE_BUILT_TEMPLATE_ID: '6886e9d3e54bd47bf2fbb11b',
  },
}

if (override) {
  // do overrides here
  config.development.FUNNEL_SERVICE_URL = 'http://localhost:5054/funnels'
}
export default config[process.env.mode]
