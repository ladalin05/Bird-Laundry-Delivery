import { fileURLToPath } from 'url'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  devServer: {
    port: 3002
  },

  css: ['~/assets/css/tailwind.css'],

  alias: {
    '@': fileURLToPath(new URL('./app', import.meta.url))
  },
  modules: [
    '@nuxtjs/tailwindcss',
    'shadcn-nuxt',
    '@nuxtjs/i18n',
    '@pinia/nuxt',
    '@nuxt/eslint',
    '@nuxtjs/color-mode',
  ],
  colorMode: {
    classPrefix: '',
    classSuffix: '',
    preference: 'light',
    fallback: 'light',
    storageKey: 'nuxt-color-mode',
  },
  shadcn: {
    /**
     * Prefix for all the imported component
     */
    prefix: '',
    /**
     * Directory that the component lives in.
     * @default "./components/ui"
     */
    componentDir: './app/components/ui'
  },
  i18n: {
    locales: [
      { code: 'en', file: 'en.json', name: 'English' },
      { code: 'km', file: 'km.json', name: 'ភាសាខ្មែរ' }
    ],
    // @ts-expect-error - i18n module type mismatch in this version
    lazy: true,
    langDir: '../app/i18n/locales',
    defaultLocale: 'en',
    strategy: 'no_prefix',
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'i18n_redirected',
      redirectOn: 'root',
    },
  },
  routeRules: {
    '/api/**': {
      proxy: process.env.NUXT_API_BASE_URL ? `${process.env.NUXT_API_BASE_URL}/api/**` : 'http://localhost:3001/api/**'
    }
  },
  runtimeConfig: {
    // Private keys are only available on the server
    apiSecret: '',

    public: {
      // No sensitive config here
    }
  }
})
