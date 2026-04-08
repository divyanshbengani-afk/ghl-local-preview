const override = false
interface Config {
  [key: string]: {
    DOMAIN_RESELLING_SERVICE_URL: string
    REBILLING_SERVICE_URL: string
    FUNNEL_SERVICE_URL: string
    mode: 'development' | 'staging' | 'beta' | 'production' | 'interop'
    FUNNEL_SERVER_IP_ADDRESS: string
    FUNNEL_CNAME_ADDRESS: string
    WORDPRESS_SERVICE_URL: string
    LOCATION_SERVICE_URL: string
  }
}
const config: Config = {
  development: {
    DOMAIN_RESELLING_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/domains',
    FUNNEL_SERVICE_URL: 'https://staging.backend.leadconnectorhq.com/funnels',
    REBILLING_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/saas-billing-v2',
    FUNNEL_SERVER_IP_ADDRESS: '162.159.140.166',
    FUNNEL_CNAME_ADDRESS: 'staging.sites.ludicrous.cloud',
    WORDPRESS_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/wordpress',
    LOCATION_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/locations',
    mode: 'development',
  },
  staging: {
    DOMAIN_RESELLING_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/domains',
    FUNNEL_SERVICE_URL: 'https://staging.backend.leadconnectorhq.com/funnels',
    REBILLING_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/saas-billing-v2',
    FUNNEL_SERVER_IP_ADDRESS: '162.159.140.166',
    FUNNEL_CNAME_ADDRESS: 'staging.sites.ludicrous.cloud',
    WORDPRESS_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/wordpress',
    LOCATION_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/locations',
    mode: 'staging',
  },
  beta: {
    DOMAIN_RESELLING_SERVICE_URL: 'https://backend.leadconnectorhq.com/domains',
    FUNNEL_SERVICE_URL: 'https://backend.leadconnectorhq.com/funnels',
    REBILLING_SERVICE_URL:
      'https://backend.leadconnectorhq.com/saas-billing-v2',
    FUNNEL_SERVER_IP_ADDRESS: '162.159.140.166',
    FUNNEL_CNAME_ADDRESS: 'sites.ludicrous.cloud',
    WORDPRESS_SERVICE_URL: 'https://backend.leadconnectorhq.com/wordpress',
    LOCATION_SERVICE_URL: 'https://backend.leadconnectorhq.com/locations',
    mode: 'beta',
  },
  production: {
    DOMAIN_RESELLING_SERVICE_URL: 'https://backend.leadconnectorhq.com/domains',
    FUNNEL_SERVICE_URL: 'https://backend.leadconnectorhq.com/funnels',
    REBILLING_SERVICE_URL:
      'https://backend.leadconnectorhq.com/saas-billing-v2',
    FUNNEL_SERVER_IP_ADDRESS: '162.159.140.166',
    FUNNEL_CNAME_ADDRESS: 'sites.ludicrous.cloud',
    WORDPRESS_SERVICE_URL: 'https://backend.leadconnectorhq.com/wordpress',
    LOCATION_SERVICE_URL: 'https://backend.leadconnectorhq.com/locations',
    mode: 'production',
  },
  interop: {
    DOMAIN_RESELLING_SERVICE_URL:
      'https://interop.services.leadconnectorhq.com/domains',
    FUNNEL_SERVICE_URL: 'https://interop.services.leadconnectorhq.com/funnels',
    REBILLING_SERVICE_URL:
      'https://interop.services.leadconnectorhq.com/saas-billing-v2',
    FUNNEL_SERVER_IP_ADDRESS: '162.159.140.166',
    FUNNEL_CNAME_ADDRESS: 'sites.ludicrous.cloud',
    WORDPRESS_SERVICE_URL:
      'https://interop.services.leadconnectorhq.com/wordpress',
    LOCATION_SERVICE_URL:
      'https://interop.services.leadconnectorhq.com/locations',
    mode: 'interop',
  },
}

if (override) {
  // do overrides here
}
export default config[process.env.mode]
