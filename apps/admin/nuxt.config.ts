// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  extends: ['../../packages/design'],
  ssr: false,
  devtools: { enabled: true },
  runtimeConfig: {
    public: {
      api: {
        url: '',
      },
    },
  },
  compatibilityDate: '2025-07-15',
  i18n: {
    langDir: 'locales',
    locales: [
      {
        code: 'fr',
        file: 'fr.json',
      },
      {
        code: 'en',
        file: 'en.json',
      },
      {
        code: 'de',
        file: 'de.json',
      },
      {
        code: 'es',
        file: 'es.json',
      },
      {
        code: 'ja',
        file: 'ja.json',
      },
    ],
  },
});
