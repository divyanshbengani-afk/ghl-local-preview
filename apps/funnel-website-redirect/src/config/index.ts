const override = false
interface Config {
  [key: string]: {
    BASE_URL: string
    FUNNEL_SERVICE_URL: string
    DOMAIN_RESELLING_SERVICE_URL: string
    LOCATION_SERVICE_URL: string
    FUNNEL_SHARE_URL: string
    TEMPLATE_SERVICE_URL: string
    mode: 'development' | 'staging' | 'beta' | 'production' | 'interop'
  }
}
const config: Config = {
  development: {
    BASE_URL: 'https://highlevel-staging.appspot.com',
    FUNNEL_SERVICE_URL: 'https://staging.backend.leadconnectorhq.com/funnels',
    DOMAIN_RESELLING_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/domains',
    LOCATION_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/locations',
    FUNNEL_SHARE_URL: 'http://localhost:8080/funnels/share',
    TEMPLATE_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/templates',
    mode: 'development',
  },
  staging: {
    BASE_URL: 'https://highlevel-staging.appspot.com',
    FUNNEL_SERVICE_URL: 'https://staging.backend.leadconnectorhq.com/funnels',
    DOMAIN_RESELLING_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/domains',
    LOCATION_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/locations',
    FUNNEL_SHARE_URL: 'https://affiliate-dot-highlevel-staging.appspot.com',
    TEMPLATE_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/templates',
    mode: 'staging',
  },
  beta: {
    BASE_URL: 'https://beta-dot-highlevel-backend.appspot.com',
    FUNNEL_SERVICE_URL: 'https://backend.leadconnectorhq.com/funnels',
    DOMAIN_RESELLING_SERVICE_URL: 'https://backend.leadconnectorhq.com/domains',
    LOCATION_SERVICE_URL: 'https://backend.leadconnectorhq.com/locations',
    FUNNEL_SHARE_URL: 'https://affiliates.gohighlevel.com',
    TEMPLATE_SERVICE_URL: 'https://backend.leadconnectorhq.com/templates',
    mode: 'beta',
  },
  production: {
    BASE_URL: 'https://api.leadconnectorhq.com',
    FUNNEL_SERVICE_URL: 'https://backend.leadconnectorhq.com/funnels',
    LOCATION_SERVICE_URL: 'https://backend.leadconnectorhq.com/locations',
    DOMAIN_RESELLING_SERVICE_URL: 'https://backend.leadconnectorhq.com/domains',
    FUNNEL_SHARE_URL: 'https://affiliates.gohighlevel.com',
    TEMPLATE_SERVICE_URL: 'https://backend.leadconnectorhq.com/templates',
    mode: 'production',
  },
  interop: {
    BASE_URL: 'https://highlevel-staging.appspot.com',
    FUNNEL_SERVICE_URL: 'https://interop.services.leadconnectorhq.com/funnels',
    LOCATION_SERVICE_URL:
      'https://interop.services.leadconnectorhq.com/locations',
    DOMAIN_RESELLING_SERVICE_URL:
      'https://interop.services.leadconnectorhq.com/domains',
    FUNNEL_SHARE_URL: 'https://affiliates.gohighlevel.com',
    TEMPLATE_SERVICE_URL:
      'https://interop.services.leadconnectorhq.com/templates',
    mode: 'interop',
  },
}

if (override) {
  // do overrides here
  config.development.FUNNEL_SERVICE_URL = 'http://localhost:5054/funnels'
}
export default config[process.env.mode]
