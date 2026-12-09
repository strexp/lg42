import { defineConfig, presetIcons } from 'unocss'
import { aliases } from 'vuetify/iconsets/mdi-unocss'

export default defineConfig({
  presets: [presetIcons()],
  // Vuetify resolves its internal icon aliases at runtime, so make sure
  // UnoCSS generates those classes even though they are not literal
  // strings in our templates.
  safelist: Object.values(aliases)
})
