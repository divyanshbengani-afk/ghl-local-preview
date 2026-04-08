import {
  attachAsyncAppsFromManifest,
  initFederation,
} from '@gohighlevel/ghl-module-federation-plugin'

import * as Vue from 'vue'
import * as VueRouter from 'vue-router'
import axios from 'axios'
import * as VueI18n from 'vue-i18n'

const remoteConfigEnv = {
  development: {
    funnelWebsiteDomainApp:
      'https://staging.appcdn.leadconnectorhq.com/leadgen/funnel-website-domains/remoteEntry.js?nocache=true',
  },
  staging: {
    funnelWebsiteDomainApp:
      'https://staging.appcdn.leadconnectorhq.com/leadgen/funnel-website-domains--ver--funnel-website-rsbuild/remoteEntry.js?nocache=true',
  },
  production: {
    funnelWebsiteDomainApp:
      'https://appcdn.leadconnectorhq.com/leadgen/funnel-website-domains/remoteEntry.js?nocache=true',
  },
  interop: {
    funnelWebsiteDomainApp:
      'https://interop.appcdn.leadconnectorhq.com/leadgen/funnel-website-domains/remoteEntry.js?nocache=true',
  },
  beta: {
    funnelWebsiteDomainApp:
      'https://beta.appcdn.leadconnectorhq.com/leadgen/funnel-website-domains/remoteEntry.js?nocache=true',
  },
}

if (
  process.env.NODE_ENV === 'development' ||
  process.env.NODE_ENV === 'staging'
) {
  // remoteConfigEnv.development.funnelWebsiteDomainApp =
  //   'http://localhost:3006/remoteEntry.js'
}

let config = remoteConfigEnv[process.env.NODE_ENV]

// Todo: change once the testing is done
if (
  process.env.NODE_ENV !== 'development' &&
  process.env.NODE_ENV !== 'staging'
) {
  config = attachAsyncAppsFromManifest(config, process.env.NODE_ENV)
}

const remoteApps = []

Object.keys(config).forEach(key => {
  remoteApps.push({
    name: key,
    alias: key,
    entry: config[key],
  })
})

export const initRemoteApps = () => {
  initFederation({
    name: 'domain-reselling-remote-apps',
    remotes: remoteApps,
    shared: {
      vue: {
        version: Vue.version,
        lib: () => Vue,
        shareConfig: { singleton: true, requiredVersion: '^3.4.30' },
      },
      'vue-i18n': {
        version: '9.13.1',
        lib: () => VueI18n,
        shareConfig: { singleton: true, requiredVersion: '^9.13.1' },
      },
      axios: {
        version: '1.7.2',
        lib: () => axios,
        shareConfig: { singleton: true, requiredVersion: '^1.7.2' },
      },
      // Tree-shakeable libraries - no lib provider to maintain tree-shaking
      'lodash-es': {
        shareConfig: { singleton: true, requiredVersion: '^4.17.21' },
      },
      lodash: {
        shareConfig: { singleton: true, requiredVersion: '^4.17.21' },
      },
      'vue-router': {
        version: '4.5.0',
        lib: () => VueRouter,
        shareConfig: { singleton: true, requiredVersion: '^4.5.0' },
      },
    },
  })
}
