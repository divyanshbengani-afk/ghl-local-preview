const {
  attachFederatedAppsFromManifest,
} = require('@gohighlevel/ghl-module-federation-plugin')

const remoteConfigEnv = {
  development: {
    productsApp:
      'productsApp@https://staging.appcdn.leadconnectorhq.com/leadgen/products/remoteEntry.js?nocache=true',
  },
  staging: {
    productsApp:
      'productsApp@https://staging.appcdn.leadconnectorhq.com/leadgen/products/remoteEntry.js?nocache=true',
  },
  production: {
    productsApp:
      'productsApp@https://appcdn.leadconnectorhq.com/leadgen/products/remoteEntry.js',
  },
  interop: {
    productsApp:
      'productsApp@https://interop.appcdn.leadconnectorhq.com/leadgen/products/remoteEntry.js?nocache=true',
  },
  beta: {
    productsApp:
      'productsApp@https://beta.appcdn.leadconnectorhq.com/leadgen/products/remoteEntry.js?nocache=true',
  },
}

let config = remoteConfigEnv[process.env.NODE_ENV]

// Todo: change once the testing is done
if (
  process.env.NODE_ENV !== 'development' &&
  process.env.NODE_ENV !== 'staging'
) {
  config = attachFederatedAppsFromManifest(
    Object.keys(config),
    process.env.NODE_ENV
  )
}
exports.remoteAppConfig = config
