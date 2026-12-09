import 'vuetify/styles'
import { createVuetify, type ThemeDefinition } from 'vuetify'
import { aliases, mdi } from 'vuetify/iconsets/mdi-unocss'

const darkTheme: ThemeDefinition = {
  dark: true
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
        rounded: 'xl',
        elevation: 0
      },
      VTextField: {
        variant: 'outlined',
        density: 'comfortable',
        color: 'primary'
      },
      VBtn: {
        rounded: 'xl',
        height: 48
      },
      VChip: {
        rounded: 'lg'
      }
    }
  })
  nuxtApp.vueApp.use(vuetify)
})
