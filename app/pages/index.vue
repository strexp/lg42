<script setup lang="ts">
import type { ApiResponse, Route } from '~/types/api'

type CacheStatus = 'MISS' | 'BACKEND_HIT' | 'SWR_HIT'

const route = useRoute()
const router = useRouter()
const requestFetch = useRequestFetch()
const { ensureMetadata, getRouterInfo, getFlag } = useMetadata()

const runtimeConfig = useRuntimeConfig()
const siteFooter = runtimeConfig.public.siteFooter as string
const siteTitle = runtimeConfig.public.siteTitle as string
const siteDescr = runtimeConfig.public.siteDescr as string
const siteUrl = (runtimeConfig.public.siteUrl as string).replace(/\/+$/, '')

function readRouteIp() {
  const ip = route.query.ip
  return Array.isArray(ip) ? ip[0] : ip
}

const initialIp = readRouteIp()
const searchQuery = ref(initialIp ?? '')
const hasSearched = ref(Boolean(initialIp))
const panel = ref<string[]>([])
const localCacheStatus = useState<CacheStatus | null>('routes:cache-status', () => null)

const {
  data: result,
  error: requestError,
  pending: loading,
  refresh,
  clear
} = await useAsyncData(
  'routes',
  async (_nuxtApp, { signal }) => {
    const ip = searchQuery.value.trim()
    if (!ip) return null

    // On a deep link the metadata is needed for SSR router/community labels.
    // On a normal first load it is still loaded on demand.
    try {
      await ensureMetadata()
    } catch {
      // Results can still be rendered with raw community values.
    }

    return await requestFetch<ApiResponse>('/api/routes', {
      query: { ip },
      signal,
      onResponse({ response }) {
        const cacheHeader = response.headers.get('x-lg-cache')
        localCacheStatus.value =
          cacheHeader === 'MISS' || cacheHeader === 'BACKEND_HIT' || cacheHeader === 'SWR_HIT'
            ? cacheHeader
            : null
      }
    })
  },
  {
    immediate: Boolean(initialIp),
    dedupe: 'cancel'
  }
)

const error = computed<string | null>(() => {
  const err = requestError.value
  if (!err) return null

  if (err.statusCode === 404) {
    return 'No matching routing entry found.'
  }

  const data = err.data as { statusMessage?: string; message?: string } | undefined
  return data?.statusMessage || err.statusMessage || err.message || 'Failed to fetch data'
})

const showEmpty = computed(() => {
  return hasSearched.value && !loading.value && !error.value && !result.value
})

const displayCacheStatus = computed<CacheStatus>(() => {
  return localCacheStatus.value ?? (result.value?.api.result_from_cache ? 'BACKEND_HIT' : 'MISS')
})

const cacheLabel = computed(() => {
  switch (displayCacheStatus.value) {
    case 'SWR_HIT':
      return 'SWR HIT'
    case 'BACKEND_HIT':
      return 'BACKEND HIT'
    default:
      return 'MISS'
  }
})

const cacheColor = computed(() => {
  switch (displayCacheStatus.value) {
    case 'SWR_HIT':
      return 'success'
    case 'BACKEND_HIT':
      return 'teal'
    default:
      return 'info'
  }
})

const cacheTitle = computed(() => {
  switch (displayCacheStatus.value) {
    case 'SWR_HIT':
      return 'Served from Nitro SWR cache'
    case 'BACKEND_HIT':
      return 'Served from upstream birdwatcher cache'
    default:
      return 'Fetched from upstream birdwatcher'
  }
})

const pageTitle = computed(() => {
  return result.value ? `${searchQuery.value} - ${siteTitle}` : siteTitle
})

const canonicalUrl = computed(() => `${siteUrl}${route.fullPath}`)

useSeoMeta({
  title: () => pageTitle.value,
  description: siteDescr,
  ogTitle: () => pageTitle.value,
  ogDescription: siteDescr,
  ogType: 'website',
  ogSiteName: siteTitle,
  ogUrl: () => canonicalUrl.value,
  twitterCard: 'summary'
})

useHead({
  link: [{ rel: 'canonical', href: () => canonicalUrl.value }]
})

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return Number.isNaN(date.getTime()) ? dateStr : date.toLocaleString()
}

const resetResult = () => {
  searchQuery.value = ''
  hasSearched.value = false
  panel.value = []
  localCacheStatus.value = null
  clear()
}

const performLookup = async (query: string) => {
  if (!import.meta.client) return

  const value = query.trim()
  if (!value) return

  searchQuery.value = value
  hasSearched.value = true
  panel.value = []
  localCacheStatus.value = null
  requestError.value = undefined

  await router.replace({ query: { ...route.query, ip: value } })
  await refresh()
}

watch(
  () => route.query.ip,
  async (ip) => {
    if (!import.meta.client) return

    const next = Array.isArray(ip) ? ip[0] : ip
    if (!next) {
      resetResult()
      return
    }

    if (next !== searchQuery.value) {
      await performLookup(next)
    }
  }
)

const groupedRoutes = computed(() => {
  if (!result.value?.routes) return {}
  const groups: Record<string, Route[]> = {}
  result.value.routes.forEach((route) => {
    const nh = route.learnt_from
    if (!groups[nh]) groups[nh] = []
    groups[nh].push(route)
  })
  for (const key in groups) {
    groups[key]?.sort((a, b) => b.bgp.local_pref - a.bgp.local_pref)
  }
  return groups
})
</script>

<template>
  <v-container
    fluid
    class="fill-height flex-column align-center transition-all px-4"
    :class="hasSearched ? 'justify-start pt-10' : 'justify-center'"
  >
    <div class="w-100 transition-width" :style="{ maxWidth: hasSearched ? '1000px' : '600px' }">
      <SearchForm
        v-model="searchQuery"
        :loading="loading"
        :compact="hasSearched"
        class="mb-6"
        @search="performLookup"
      />
    </div>

    <div v-if="loading" class="w-100 animate-fade-in" style="max-width: 1000px">
      <v-skeleton-loader type="article, article, article" class="glass-effect rounded-xl" />
    </div>

    <div v-if="error && !loading" class="w-100 animate-fade-in" style="max-width: 1000px">
      <v-alert color="error" variant="tonal" icon="i-mdi:alert-circle" border="start" rounded="xl">
        {{ error }}
      </v-alert>
    </div>

    <div v-if="showEmpty" class="w-100 animate-fade-in" style="max-width: 1000px">
      <v-sheet class="glass-effect px-6 py-10 text-center" rounded="xl">
        <v-icon icon="i-mdi:map-search-outline" size="56" class="text-medium-emphasis mb-4" />
        <div class="text-h6 font-weight-bold">No routes found</div>
        <div class="text-body-2 text-medium-emphasis mt-2">
          Try another DN42 IPv4/IPv6 address or prefix.
        </div>
      </v-sheet>
    </div>

    <div v-if="result && !loading" class="w-100 animate-fade-in" style="max-width: 1000px">
      <v-row dense class="mb-4">
        <v-col cols="12" sm="4" md="3">
          <v-sheet
            class="glass-effect py-2 px-4 d-flex align-center justify-space-between"
            rounded="xl"
          >
            <div class="d-flex align-center text-caption text-medium-emphasis">
              <v-icon icon="i-mdi:server" size="small" class="mr-2" />
              API Version
            </div>
            <span class="text-body-2 font-weight-bold">{{ result.api.Version }}</span>
          </v-sheet>
        </v-col>

        <v-col cols="12" sm="4" md="3">
          <v-sheet
            class="glass-effect py-2 px-4 d-flex align-center justify-space-between"
            rounded="xl"
          >
            <div class="d-flex align-center text-caption text-medium-emphasis">
              <v-icon icon="i-mdi:database" size="small" class="mr-2" />
              Cache
            </div>
            <v-chip
              size="x-small"
              :color="cacheColor"
              variant="flat"
              class="font-weight-bold"
              :title="cacheTitle"
            >
              {{ cacheLabel }}
            </v-chip>
          </v-sheet>
        </v-col>

        <v-col cols="12" sm="4" md="6">
          <v-sheet class="glass-effect py-2 px-4 d-flex align-center" rounded="xl">
            <v-icon icon="i-mdi:clock-outline" size="small" class="mr-2 text-medium-emphasis" />
            <span class="text-caption text-medium-emphasis mr-2">TTL:</span>
            <span class="text-body-2 font-mono">{{ formatDate(result.ttl) }}</span>
          </v-sheet>
        </v-col>
      </v-row>

      <v-expansion-panels v-model="panel" variant="default" class="custom-panels">
        <v-expansion-panel
          v-for="(routes, nextHop) in groupedRoutes"
          :key="nextHop"
          elevation="0"
          bg-color="transparent"
          class="glass-effect mb-0 border-thin"
          rounded="xl"
        >
          <v-expansion-panel-title class="py-4">
            <template #default="{ expanded }">
              <v-row align="center" no-gutters>
                <v-col cols="auto" class="mr-4">
                  <div class="flag-container text-h4">
                    {{ getFlag(getRouterInfo(String(nextHop)).country) }}
                  </div>
                </v-col>

                <v-col>
                  <div class="text-subtitle-1 font-weight-bold">
                    {{ getRouterInfo(String(nextHop)).name }}
                    <v-chip class="ml-2" size="x-small">{{ nextHop }}</v-chip>
                  </div>
                  <div class="text-caption text-medium-emphasis d-flex align-center mt-1">
                    <span class="d-none d-sm-flex align-center">
                      <v-icon size="x-small" icon="i-mdi:map-marker" class="mr-1" />
                      {{ getRouterInfo(String(nextHop)).location }}
                    </span>
                  </div>
                </v-col>

                <v-col cols="auto" class="d-flex align-center">
                  <v-chip
                    class="mr-2"
                    size="small"
                    :color="expanded ? 'primary' : 'surface-variant'"
                    variant="flat"
                  >
                    {{ routes.length }} Route{{ routes.length > 1 ? 's' : '' }}
                  </v-chip>
                </v-col>
              </v-row>
            </template>
          </v-expansion-panel-title>

          <v-expansion-panel-text>
            <RouteList :routes="routes" />
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>
    </div>
    <div class="text-center text-caption text-disabled mt-8 pb-8">{{ siteFooter }}</div>
  </v-container>
</template>

<style scoped>
.transition-all {
  transition: all 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}
.transition-width {
  transition: max-width 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}

.glass-effect {
  background: rgba(30, 41, 59, 0.6) !important;
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
}

.bg-surface-light {
  background: rgba(255, 255, 255, 0.05);
}

.animate-fade-in {
  animation: fadeIn 0.5s ease-out forwards;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

:deep(.v-expansion-panel-title) {
  padding: 16px 24px;
}
</style>
