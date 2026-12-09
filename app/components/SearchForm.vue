<script setup lang="ts">
import { validateIpOrPrefix } from '~/utils/validateIp'

const props = defineProps<{
  loading: boolean
  compact?: boolean
  modelValue?: string
}>()

const emit = defineEmits<{
  search: [query: string]
  'update:modelValue': [value: string]
}>()

const valid = ref(false)
const focused = ref(false)

const runtimeConfig = useRuntimeConfig()
const siteTitle = runtimeConfig.public.siteTitle as string
const siteDescr = runtimeConfig.public.siteDescr as string

const query = computed({
  get: () => props.modelValue || '',
  set: (val) => emit('update:modelValue', val)
})

const rules = [
  (v: string) => !!v?.trim() || 'Input is required',
  (v: string) => {
    const result = validateIpOrPrefix(v)
    if (result.isValid) {
      return true
    }
    return result.errorMessage
  }
]

const submit = () => {
  if (!valid.value) return
  const value = query.value.trim()
  if (value) emit('search', value)
}
</script>

<template>
  <v-card :class="compact ? 'pa-4' : 'pa-8'">
    <v-expand-transition>
      <div v-if="!compact" class="d-flex flex-column align-center mb-8">
        <h1
          class="text-display-small text-sm-display-medium text-md-display-large font-weight-bold mb-2 text-center text-primary"
        >
          {{ siteTitle }}
        </h1>
        <div class="d-flex align-center text-medium-emphasis mt-2">
          <span class="text-title-medium">{{ siteDescr }}</span>
        </div>
      </div>
    </v-expand-transition>

    <v-form v-model="valid" @submit.prevent="submit">
      <div class="d-flex flex-column flex-md-row ga-3">
        <div class="flex-grow-1">
          <v-text-field
            v-model="query"
            :rules="rules"
            placeholder="IPv4/IPv6 Address / CIDR"
            :loading="loading"
            class="search-input"
            @focus="focused = true"
            @blur="focused = false"
          >
            <template #prepend-inner>
              <v-icon icon="i-mdi:magnify" :color="focused ? 'primary' : 'grey'" />
            </template>
          </v-text-field>
        </div>

        <v-btn
          type="submit"
          color="primary"
          :loading="loading"
          :disabled="!query || !valid"
          class="flex-shrink-0 text-capitalize text-title-medium font-weight-bold w-100 w-md-auto"
        >
          Submit
        </v-btn>
      </div>
    </v-form>
  </v-card>
</template>
