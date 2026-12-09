<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{
  error: NuxtError
}>()

const statusCode = computed(() => props.error.status ?? props.error.statusCode ?? 500)
const statusText = computed(() => props.error.statusText ?? props.error.statusMessage ?? 'Error')

useSeoMeta({
  title: () => `${statusCode.value} - ${statusText.value}`,
  robots: 'noindex'
})

const goHome = () => clearError({ redirect: '/' })
</script>

<template>
  <v-app>
    <v-main class="d-flex align-center justify-center pa-6">
      <v-card max-width="520" class="pa-10 text-center">
        <div class="text-display-large font-weight-bold text-primary">{{ statusCode }}</div>
        <h1 class="text-headline-small mt-4">{{ statusText }}</h1>
        <p class="text-body-medium text-medium-emphasis mt-3 mb-6">
          The requested page could not be loaded. Check the address or return to the looking glass.
        </p>
        <v-btn color="primary" @click="goHome">Back to Looking Glass</v-btn>
      </v-card>
    </v-main>
  </v-app>
</template>
