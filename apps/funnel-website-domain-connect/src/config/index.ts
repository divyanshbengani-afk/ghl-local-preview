const override = false
interface Config {
  [key: string]: {
    EMAIL_ISV_SERVICE_URL: string
    DOMAIN_SERVICE_URL: string
    DOMAIN_CONNECT_SERVICE_URL: string
    FUNNEL_ROOT_DOMAIN_IP_ADDRESS: string
    FUNNEL_SUB_DOMAIN_URL: string
    CLIENT_PORTAL_ROOT_DOMAIN_IP_ADDRESS: string
    CLIENT_PORTAL_SUB_DOMAIN_URL: string
    VIBE_ROOT_DOMAIN_IP_ADDRESS: string
    VIBE_SUB_DOMAIN_URL: string
    API_DOMAIN_SUB_DOMAIN_URL: string
    WHITELABEL_APP_SUB_DOMAIN_URL: string
    WORDPRESS_ROOT_DOMAIN_IP_ADDRESS: string
    DOMAIN_BRANDED_SUB_DOMAIN_URL: string
    WORDPRESS_SERVICE_URL: string
    mode: 'development' | 'staging' | 'beta' | 'production' | 'interop'
  }
}
const config: Config = {
  development: {
    FUNNEL_ROOT_DOMAIN_IP_ADDRESS: '162.159.140.166',
    FUNNEL_SUB_DOMAIN_URL: 'staging.sites.ludicrous.cloud',
    CLIENT_PORTAL_ROOT_DOMAIN_IP_ADDRESS: '162.159.140.166',
    CLIENT_PORTAL_SUB_DOMAIN_URL: 'staging.clientportal.ludicrous.cloud',
    VIBE_ROOT_DOMAIN_IP_ADDRESS: '162.159.140.166',
    VIBE_SUB_DOMAIN_URL: 'staging.vibe.ludicrous.cloud',
    WORDPRESS_ROOT_DOMAIN_IP_ADDRESS: '104.18.185.50',
    API_DOMAIN_SUB_DOMAIN_URL: 'staging.brand.ludicrous.cloud',
    WHITELABEL_APP_SUB_DOMAIN_URL: 'staging.whitelabel.ludicrous.cloud',
    DOMAIN_BRANDED_SUB_DOMAIN_URL: 'staging.brand.ludicrous.cloud',
    WORDPRESS_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/wordpress',
    DOMAIN_SERVICE_URL: 'https://staging.backend.leadconnectorhq.com/domains',
    DOMAIN_CONNECT_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/domain-connect',
    EMAIL_ISV_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/email-isv',
    mode: 'development',
  },
  staging: {
    FUNNEL_ROOT_DOMAIN_IP_ADDRESS: '162.159.140.166',
    FUNNEL_SUB_DOMAIN_URL: 'staging.sites.ludicrous.cloud',
    CLIENT_PORTAL_ROOT_DOMAIN_IP_ADDRESS: '162.159.140.166',
    CLIENT_PORTAL_SUB_DOMAIN_URL: 'staging.clientportal.ludicrous.cloud',
    VIBE_ROOT_DOMAIN_IP_ADDRESS: '162.159.140.166',
    VIBE_SUB_DOMAIN_URL: 'staging.vibe.ludicrous.cloud',
    WORDPRESS_ROOT_DOMAIN_IP_ADDRESS: '104.18.185.50',
    API_DOMAIN_SUB_DOMAIN_URL: 'staging.brand.ludicrous.cloud',
    WHITELABEL_APP_SUB_DOMAIN_URL: 'staging.whitelabel.ludicrous.cloud',
    DOMAIN_BRANDED_SUB_DOMAIN_URL: 'staging.brand.ludicrous.cloud',
    WORDPRESS_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/wordpress',
    DOMAIN_SERVICE_URL: 'https://staging.backend.leadconnectorhq.com/domains',
    DOMAIN_CONNECT_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/domain-connect',
    EMAIL_ISV_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/email-isv',
    mode: 'staging',
  },
  beta: {
    FUNNEL_ROOT_DOMAIN_IP_ADDRESS: '162.159.140.166',
    FUNNEL_SUB_DOMAIN_URL: 'sites.ludicrous.cloud',
    CLIENT_PORTAL_ROOT_DOMAIN_IP_ADDRESS: '162.159.140.166',
    CLIENT_PORTAL_SUB_DOMAIN_URL: 'clientportal.ludicrous.cloud',
    VIBE_ROOT_DOMAIN_IP_ADDRESS: '162.159.140.166',
    VIBE_SUB_DOMAIN_URL: 'vibe.ludicrous.cloud',
    WORDPRESS_ROOT_DOMAIN_IP_ADDRESS: '104.18.185.50',
    API_DOMAIN_SUB_DOMAIN_URL: 'brand.ludicrous.cloud',
    WHITELABEL_APP_SUB_DOMAIN_URL: 'whitelabel.ludicrous.cloud',
    DOMAIN_BRANDED_SUB_DOMAIN_URL: 'brand.ludicrous.cloud',
    DOMAIN_CONNECT_SERVICE_URL:
      'https://backend.leadconnectorhq.com/domain-connect',
    WORDPRESS_SERVICE_URL: 'https://backend.leadconnectorhq.com/wordpress',
    DOMAIN_SERVICE_URL: 'https://backend.leadconnectorhq.com/domains',
    EMAIL_ISV_SERVICE_URL: 'https://backend.leadconnectorhq.com/email-isv',
    mode: 'beta',
  },
  production: {
    FUNNEL_ROOT_DOMAIN_IP_ADDRESS: '162.159.140.166',
    FUNNEL_SUB_DOMAIN_URL: 'sites.ludicrous.cloud',
    CLIENT_PORTAL_ROOT_DOMAIN_IP_ADDRESS: '162.159.140.166',
    CLIENT_PORTAL_SUB_DOMAIN_URL: 'clientportal.ludicrous.cloud',
    VIBE_ROOT_DOMAIN_IP_ADDRESS: '162.159.140.166',
    VIBE_SUB_DOMAIN_URL: 'vibe.ludicrous.cloud',
    WORDPRESS_ROOT_DOMAIN_IP_ADDRESS: '104.18.185.50',
    API_DOMAIN_SUB_DOMAIN_URL: 'brand.ludicrous.cloud',
    WHITELABEL_APP_SUB_DOMAIN_URL: 'whitelabel.ludicrous.cloud',
    DOMAIN_BRANDED_SUB_DOMAIN_URL: 'brand.ludicrous.cloud',
    DOMAIN_CONNECT_SERVICE_URL:
      'https://backend.leadconnectorhq.com/domain-connect',
    WORDPRESS_SERVICE_URL: 'https://backend.leadconnectorhq.com/wordpress',
    EMAIL_ISV_SERVICE_URL: 'https://backend.leadconnectorhq.com/email-isv',
    DOMAIN_SERVICE_URL: 'https://backend.leadconnectorhq.com/domains',
    mode: 'production',
  },
  interop: {
    FUNNEL_ROOT_DOMAIN_IP_ADDRESS: '162.159.140.166',
    FUNNEL_SUB_DOMAIN_URL: 'staging.sites.ludicrous.cloud',
    CLIENT_PORTAL_ROOT_DOMAIN_IP_ADDRESS: '162.159.140.166',
    CLIENT_PORTAL_SUB_DOMAIN_URL: 'staging.clientportal.ludicrous.cloud',
    VIBE_ROOT_DOMAIN_IP_ADDRESS: '162.159.140.166',
    VIBE_SUB_DOMAIN_URL: 'staging.vibe.ludicrous.cloud',
    WORDPRESS_ROOT_DOMAIN_IP_ADDRESS: '104.18.185.50',
    API_DOMAIN_SUB_DOMAIN_URL: 'staging.brand.ludicrous.cloud',
    WHITELABEL_APP_SUB_DOMAIN_URL: 'staging.whitelabel.ludicrous.cloud',
    DOMAIN_BRANDED_SUB_DOMAIN_URL: 'staging.brand.ludicrous.cloud',
    DOMAIN_CONNECT_SERVICE_URL:
      'https://interop.services.leadconnectorhq.com/domain-connect',
    WORDPRESS_SERVICE_URL:
      'https://interop.services.leadconnectorhq.com/wordpress',
    EMAIL_ISV_SERVICE_URL:
      'https://interop.services.leadconnectorhq.com/email-isv',
    DOMAIN_SERVICE_URL: 'https://interop.services.leadconnectorhq.com/domains',
    mode: 'interop',
  },
}

if (override) {
  // do overrides here
  // config.development.DOMAIN_CONNECT_SERVICE_URL =
  //   'http://localhost:6050/domain-connect'
}
export default config[process.env.mode]
