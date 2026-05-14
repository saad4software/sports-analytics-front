// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  modules: [
    '@nuxt/eslint',
    '@nuxt/image',
    '@nuxt/scripts',
    '@nuxt/ui',
    '@nuxtjs/i18n'
  ],
  app: {
    pageTransition: { name: 'page', mode: 'out-in' }
  },
  i18n: {
    locales: [
      {
        code: 'en',
        file: 'en.json'
      },
      {
        code: 'de',
        file: 'de.json'
      },
    ],
    lazy: true,
    langDir: '../lang',
    defaultLocale: 'en',
    strategy: 'no_prefix',
  },
  css: ['~/assets/css/main.css'],
  icon: {
    provider: 'iconify',
    serverBundle: false,
    customCollections: [{
      prefix: 'custom',
      dir: './assets/icons'
    }]
  },
  vite: {
    plugins: [
      tailwindcss(),
    ],
  },
  nitro: {
    routeRules: {
      "/api/**": { proxy: 'http://localhost:8000/**' },
    }
  },
})