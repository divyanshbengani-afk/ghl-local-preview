import { createPlatformESLintConfig } from '@platform-ui/eslint-custom-rules'

const config = createPlatformESLintConfig({
  ignores: [
    '**/node_modules/**',
    'node_modules/**',
    '**/build/**',
    'build/**',
    '**/dist/**',
    '**/coverage/**',
    '**/storybook-static/**',
    '**/firebase/**',
    '**/turbo/**',
    '**/turbo/**',
    'dist/**',
    // Ignore config and non-source files
    '**/*.config.js',
    '**/*.config.mjs',
    '**/webpack.config.js',
    '**/tailwind.config.js',
    '**/babel.config.js',
    '**/package.json',
    '**/tsconfig.json',
    '**/.vscode/**',
    '**/locales/**',
    '**/turbo.json',

    'vue.config.js',
    

  ]
})

// Fix for globals with trailing/leading whitespace bug in globals package
// ESLint 9.x doesn't allow globals with whitespace
const cleanedConfig = config.map((configItem) => {
  if (configItem?.languageOptions?.globals) {
    const cleanedGlobals = Object.fromEntries(
      Object.entries(configItem.languageOptions.globals).map(([key, value]) => [
        key.trim(),
        value,
      ])
    )
    return {
      ...configItem,
      languageOptions: {
        ...configItem.languageOptions,
        globals: cleanedGlobals,
      },
    }
  }
  return configItem
})

export default cleanedConfig