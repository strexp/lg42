import vuetify, { transformAssetUrls } from 'vite-plugin-vuetify'

export default defineNuxtConfig({
  modules: ['@nuxt/eslint', '@nuxtjs/mcp-toolkit', '@unocss/nuxt'],

  devtools: {
    enabled: true
  },

  app: {
    head: {
      htmlAttrs: {
        lang: 'en'
      },
      title: process.env.NUXT_PUBLIC_SITE_TITLE || 'lookingglass42',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content: process.env.NUXT_PUBLIC_SITE_DESCR || 'DN42 Looking Glass'
        },
        { name: 'theme-color', content: '#0f172a' }
      ],
      link: [
        // Ensure you have a favicon or remove this
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }
      ]
    }
  },

  css: ['~/assets/css/main.css'],
  runtimeConfig: {
    public: {
      siteTitle: process.env.NUXT_PUBLIC_SITE_TITLE || 'lookingglass42',
      siteDescr: process.env.NUXT_PUBLIC_SITE_DESCR || 'DN42 Looking Glass',
      siteFooter: process.env.NUXT_PUBLIC_SITE_FOOTER || 'dn42 Network Looking Glass',
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL || 'https://lg.nia.dn42'
    },
    // Server-side config for the API proxy and MCP birdwatcher
    birdwatcherUrl: process.env.BIRDWATCHER_URL || 'https://lg-api.nia.dn42',
    birdwatcherRouteTable4: process.env.BIRDWATCHER_ROUTE_TABLE4 || 'master4',
    birdwatcherRouteTable6: process.env.BIRDWATCHER_ROUTE_TABLE6 || 'master6',
    birdwatcherMaxRoutes: process.env.BIRDWATCHER_MAX_ROUTES || '50'
  },

  build: {
    transpile: ['vuetify']
  },

  routeRules: {
    '/api/routes': {
      swr: 60
    }
  },

  compatibilityDate: '2025-01-15',

  vite: {
    plugins: [vuetify({ autoImport: true })],
    vue: {
      template: {
        transformAssetUrls
      }
    }
  },

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  },

  mcp: {
    name: 'dn42 Network Looking Glass MCP'
  }
})
