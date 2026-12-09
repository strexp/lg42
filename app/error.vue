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
  <div class="error-page app-background">
    <main class="error-card">
      <div class="error-code">{{ statusCode }}</div>
      <h1 class="error-title">{{ statusText }}</h1>
      <p class="error-message">
        The requested page could not be loaded. Check the address or return to the looking glass.
      </p>
      <button type="button" class="error-button" @click="goHome">Back to Looking Glass</button>
    </main>
  </div>
</template>

<style scoped>
.error-page {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 24px;
  color: #e2e8f0;
}

.error-card {
  width: 100%;
  max-width: 520px;
  padding: 40px;
  text-align: center;
  background: rgba(30, 41, 59, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 24px;
  backdrop-filter: blur(20px);
}

.error-code {
  color: #6366f1;
  font-size: 72px;
  font-weight: 700;
  line-height: 1;
}

.error-title {
  margin: 16px 0 0;
  font-size: 24px;
}

.error-message {
  margin: 12px 0 28px;
  color: #94a3b8;
  line-height: 1.6;
}

.error-button {
  padding: 10px 20px;
  color: #fff;
  font-weight: 600;
  background: #6366f1;
  border: 0;
  border-radius: 12px;
  cursor: pointer;
}

.error-button:hover {
  background: #4f46e5;
}
</style>
