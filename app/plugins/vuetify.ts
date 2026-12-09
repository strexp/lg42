import 'vuetify/styles'
import { createVuetify, type ThemeDefinition } from 'vuetify'
import { aliases, mdi } from 'vuetify/iconsets/mdi-unocss'

const darkTheme: ThemeDefinition = {
  dark: true,
  colors: {
    background: '#0f172a',
    surface: '#1e293b',
    primary: '#818cf8',
    secondary: '#38bdf8',
    success: '#34d399',
    info: '#60a5fa',
    warning: '#fbbf24',
    error: '#f87171'
  }
}

export default defineNuxtPlugin((nuxtApp) => {
  const vuetify = createVuetify({
    theme: {
      defaultTheme: 'darkTheme',
      themes: {
        darkTheme
      }
    },
    icons: {
      defaultSet: 'mdi',
      aliases,
      sets: {
        mdi
      }
    },
    defaults: {
      global: {
        ripple: false
      },
      VCard: {
        color: 'surface',
        rounded: 'xl',
        elevation: 0
      },
      VSheet: {
        color: 'surface',
        rounded: 'xl'
      },
      VExpansionPanel: {
        bgColor: 'surface',
        rounded: 'xl',
        elevation: 0
      },
      VSkeletonLoader: {
        color: 'surface',
        rounded: 'xl'
      },
      VAlert: {
        variant: 'tonal',
        rounded: 'xl'
      },
      VTextField: {
        variant: 'outlined',
        density: 'comfortable',
        color: 'primary',
        bgColor: 'background',
        rounded: 'xl',
        hideDetails: 'auto'
      },
      VBtn: {
        rounded: 'xl',
        height: 48,
        elevation: 0
      },
      VChip: {
        rounded: 'lg'
      }
    }
  })
  nuxtApp.vueApp.use(vuetify)
})
