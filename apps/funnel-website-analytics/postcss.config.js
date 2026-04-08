const ghlTailwindPrefixWrapper = require('@ghl-plugins/tailwind-prefix-wrapper')

module.exports = {
  plugins: [
    require('tailwindcss'),
    require('autoprefixer'),
    ghlTailwindPrefixWrapper({ prefix: '.funnel-website-analytics' }),
  ],
}
