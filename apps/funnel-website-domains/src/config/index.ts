const override = false
interface Config {
  [key: string]: {
    baseUrl: string
    FUNNEL_SERVICE_URL: string
    serverIPAddress: string
    cnameRedirectURL: string
    domainHelpLink: string
    LOCATION_SERVICE_URL: string
  }
}
const config: Config = {
  development: {
    baseUrl: 'https://highlevel-staging.appspot.com',
    FUNNEL_SERVICE_URL: 'https://staging.backend.leadconnectorhq.com/funnels',
    serverIPAddress: '162.159.140.166',
    cnameRedirectURL: 'staging.sites.ludicrous.cloud',
    LOCATION_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/locations',
    domainHelpLink:
      'https://help.gohighlevel.com/support/solutions/articles/48001153720-how-to-set-up-root-domain-subdomain-for-your-funnels-websites',
  },
  staging: {
    baseUrl: 'https://highlevel-staging.appspot.com',
    FUNNEL_SERVICE_URL: 'https://staging.backend.leadconnectorhq.com/funnels',
    serverIPAddress: '162.159.140.166',
    cnameRedirectURL: 'staging.sites.ludicrous.cloud',
    domainHelpLink:
      'https://help.gohighlevel.com/support/solutions/articles/48001153720-how-to-set-up-root-domain-subdomain-for-your-funnels-websites',
    LOCATION_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/locations',
  },
  beta: {
    baseUrl: 'https://beta-dot-highlevel-backend.appspot.com',
    FUNNEL_SERVICE_URL: 'https://backend.leadconnectorhq.com/funnels',
    serverIPAddress: '162.159.140.166',
    cnameRedirectURL: 'sites.ludicrous.cloud',
    domainHelpLink:
      'https://help.gohighlevel.com/support/solutions/articles/48001153720-how-to-set-up-root-domain-subdomain-for-your-funnels-websites',
    LOCATION_SERVICE_URL: 'https://backend.leadconnectorhq.com/locations',
  },
  production: {
    baseUrl: 'https://api.leadconnectorhq.com',
    FUNNEL_SERVICE_URL: 'https://backend.leadconnectorhq.com/funnels',
    serverIPAddress: '162.159.140.166',
    cnameRedirectURL: 'sites.ludicrous.cloud',
    domainHelpLink:
      'https://help.gohighlevel.com/support/solutions/articles/48001153720-how-to-set-up-root-domain-subdomain-for-your-funnels-websites',
    LOCATION_SERVICE_URL: 'https://backend.leadconnectorhq.com/locations',
  },
  interop: {
    baseUrl: 'https://highlevel-staging.appspot.com',
    FUNNEL_SERVICE_URL: 'https://interop.services.leadconnectorhq.com/funnels',
    serverIPAddress: '162.159.140.166',
    cnameRedirectURL: 'sites.ludicrous.cloud',
    domainHelpLink:
      'https://help.gohighlevel.com/support/solutions/articles/48001153720-how-to-set-up-root-domain-subdomain-for-your-funnels-websites',
    LOCATION_SERVICE_URL:
      'https://interop.services.leadconnectorhq.com/locations',
  },
}

if (override) {
  // do overrides here
}
export default config[process.env.mode]
