import { createRsbuildConfig } from '@platform-ui/rsbuild-config-wrapper'
import { defineConfig } from '@rsbuild/core'

const mode = (process.env.NODE_ENV || 'development') as
  | 'production'
  | 'development'
  | 'staging'
  | 'interop'
  | 'beta'

export default defineConfig(
  createRsbuildConfig({
    appName: 'funnelWebsiteDomainApp',
    mode,
    moduleFederation: {
      name: 'funnelWebsiteDomainApp',
      exposes: {
        './DomainList': './src/pages/DomainList',
        './DomainActionModal': './src/pages/DomainActionModal',
      },
      sharedPackages: {
        vue: true,
        'vue-i18n': true,
        axios: true,
        dayjs: true,
        lodash: true,
        moment: true,
        'moment-timezone': true,
        'vue-router': true,
      },
    },
    tools: {},
    buildVer: process.env.BUILD_VER || '',
    buildNumber: process.env.BUILD_NUMBER || '',
    bucketPath: 'leadgen/funnel-website-domains',
    chunkFilename: 'funnelWebsiteDomainApp',
    sentryConfig: {
      authToken: process.env.SENTRY_AUTH_TOKEN,
      org: 'gohighlevel',
      project: 'ghl-funnel-website',
      dsn: 'https://a4b820e23577a8736466697ec2a98798@o176457.ingest.us.sentry.io/4507654889472000',
      module: 'funnel-website-domains',
      release: {
        setCommits: {
          auto: true,
          ignoreMissing: true,
        },
      },
      additionalConfig: {
        errorHandler: (err: any) => {
          // eslint-disable-next-line no-console
          console.warn('Sentry Error', err)
        },
      },
    },
    server: {
      port: 3006,
      hmr: true,
    },
    performance: {
      bundleAnalyze: process.env.ANALYZE ? {} : undefined,
      additionalConfig: {
        splitChunks: {
          chunks: 'all',
          minSize: 0,
          cacheGroups: {
            vendor: {
              test: /node_modules/,
              name: 'vendor',
              chunks: 'all',
              priority: 10,
            },
            common: {
              minChunks: 2,
              name: 'common',
              chunks: 'all',
              priority: 5,
            },
          },
        },
      },
    },
  })
)
