const override = false
interface Config {
  [key: string]: {
    STATS_SERVICE_URL: string
    FUNNELS_SERVICE_URL: string
    LOCATION_SERVICE_URL: string
    QRCODE_SERVER_URL?: string
    FORM_SERVER_URL?: string
    SURVEY_SERVER_URL?: string
    BLOG_SERVICE_URL?: string
    EXTERNAL_TRACKING_URL?: string
    mode?: 'development' | 'staging' | 'beta' | 'production' | 'interop'
  }
}
const config: Config = {
  development: {
    STATS_SERVICE_URL: 'https://staging.backend.leadconnectorhq.com/stats',
    // STATS_SERVICE_URL: 'http://localhost:5105/stats',
    FUNNELS_SERVICE_URL: 'https://staging.backend.leadconnectorhq.com/funnels',
    LOCATION_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/locations',
    // QRCODE_SERVER_URL: 'http://localhost:6057/qr-code/',
    QRCODE_SERVER_URL: 'https://staging.services.leadconnectorhq.com/qr-code/',
    FORM_SERVER_URL: 'http://localhost:5070/forms',
    SURVEY_SERVER_URL: 'http://localhost:5072/surveys',
    // BLOG_SERVICE_URL: 'http://localhost:5092/blogs',
    BLOG_SERVICE_URL: 'https://staging.services.leadconnectorhq.com/blogs',
    EXTERNAL_TRACKING_URL: 'http://localhost:6100/external-tracking',
    mode: 'development',
  },
  staging: {
    STATS_SERVICE_URL: 'https://staging.backend.leadconnectorhq.com/stats',
    FUNNELS_SERVICE_URL: 'https://staging.backend.leadconnectorhq.com/funnels',
    LOCATION_SERVICE_URL:
      'https://staging.backend.leadconnectorhq.com/locations',
    QRCODE_SERVER_URL: 'https://staging.services.leadconnectorhq.com/qr-code/',
    FORM_SERVER_URL: 'https://staging.services.leadconnectorhq.com/forms',
    SURVEY_SERVER_URL: 'https://staging.services.leadconnectorhq.com/surveys',
    BLOG_SERVICE_URL: 'https://staging.services.leadconnectorhq.com/blogs',
    EXTERNAL_TRACKING_URL: 'https://staging.services.leadconnectorhq.com/external-tracking',
    mode: 'staging',
  },
  production: {
    STATS_SERVICE_URL: 'https://backend.leadconnectorhq.com/stats',
    FUNNELS_SERVICE_URL: 'https://backend.leadconnectorhq.com/funnels',
    LOCATION_SERVICE_URL: 'https://backend.leadconnectorhq.com/locations',
    QRCODE_SERVER_URL: 'https://services.leadconnectorhq.com/qr-code/',
    FORM_SERVER_URL: 'https://services.leadconnectorhq.com/forms',
    SURVEY_SERVER_URL: 'https://services.leadconnectorhq.com/surveys',
    BLOG_SERVICE_URL: 'https://services.leadconnectorhq.com/blogs',
    EXTERNAL_TRACKING_URL: 'https://services.leadconnectorhq.com/external-tracking',
    mode: 'production',
  },
  interop: {
    STATS_SERVICE_URL: 'https://interop.services.leadconnectorhq.com/stats',
    FUNNELS_SERVICE_URL: 'https://interop.services.leadconnectorhq.com/funnels',
    LOCATION_SERVICE_URL:
      'https://interop.services.leadconnectorhq.com/locations',
    QRCODE_SERVER_URL: 'https://interop.services.leadconnectorhq.com/qr-code/',
    FORM_SERVER_URL: 'https://interop.services.leadconnectorhq.com/forms',
    SURVEY_SERVER_URL: 'https://interop.services.leadconnectorhq.com/surveys',
    BLOG_SERVICE_URL: 'https://interop.services.leadconnectorhq.com/blogs',
    EXTERNAL_TRACKING_URL: 'https://interop.services.leadconnectorhq.com/external-tracking',
    mode: 'interop',
  },
  beta: {
    STATS_SERVICE_URL: 'https://backend.leadconnectorhq.com/stats',
    FUNNELS_SERVICE_URL: 'https://backend.leadconnectorhq.com/funnels',
    LOCATION_SERVICE_URL: 'https://backend.leadconnectorhq.com/locations',
    QRCODE_SERVER_URL: 'https://services.leadconnectorhq.com/qr-code/',
    FORM_SERVER_URL: 'https://services.leadconnectorhq.com/forms',
    SURVEY_SERVER_URL: 'https://services.leadconnectorhq.com/surveys',
    BLOG_SERVICE_URL: 'https://services.leadconnectorhq.com/blogs',
    mode: 'production',
  },
}

if (override) {
  // do overrides here
}
export default config[process.env.mode]
