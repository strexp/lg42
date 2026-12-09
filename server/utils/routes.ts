/**
 * Route fetching utilities for birdwatcher API
 */

import type { ApiResponse, CommunityMeta, CommunityValue, Route } from '~/types/api'
import { getConfig } from './config'
import {
  getCommunityMeta,
  getExtCommunityMeta,
  getLargeCommunityMeta,
  getRouterMeta
} from './metadata'
import { buildRouteUrl } from '~/utils/routeUrl'
import { validateIpOrPrefix } from '~/utils/validateIp'

export interface EnrichedRoute extends Route {
  _router_meta?: { name: string; location: string }
  _learnt_from_meta?: { name: string; location: string }
  _communities_meta?: { community: CommunityValue; meta?: CommunityMeta }[]
  _ext_communities_meta?: { community: CommunityValue; meta?: CommunityMeta }[]
  _large_communities_meta?: { community: CommunityValue; meta?: CommunityMeta }[]
}

export interface RouteFetchResult {
  apiMeta: {
    version?: string
    cached?: string
    ttl?: string
    resultFromCache?: boolean
    error?: string
    message?: string
  }
  routes: EnrichedRoute[]
  statusCode?: number
}

function lookupCommunityMeta(
  value: CommunityValue,
  type: 'communities' | 'ext_communities' | 'large_communities'
): CommunityMeta | undefined {
  switch (type) {
    case 'communities':
      return getCommunityMeta(value)
    case 'ext_communities':
      return getExtCommunityMeta(value)
    case 'large_communities':
      return getLargeCommunityMeta(value)
  }
}

/**
 * Enrich route with metadata
 */
function enrichRoute(route: Route): EnrichedRoute {
  const enriched: EnrichedRoute = { ...route }
  const bgp = route.bgp

  if (bgp?.next_hop) {
    const meta = getRouterMeta(bgp.next_hop)
    if (meta) {
      enriched._router_meta = {
        name: meta.name,
        location: meta.location
      }
    }
  }

  if (route.learnt_from && route.learnt_from !== bgp?.next_hop) {
    const meta = getRouterMeta(route.learnt_from)
    if (meta) {
      enriched._learnt_from_meta = {
        name: meta.name,
        location: meta.location
      }
    }
  }

  if (bgp?.communities) {
    enriched._communities_meta = bgp.communities.map((community) => ({
      community,
      meta: lookupCommunityMeta(community, 'communities')
    }))
  }

  if (bgp?.ext_communities) {
    enriched._ext_communities_meta = bgp.ext_communities.map((community) => ({
      community,
      meta: lookupCommunityMeta(community, 'ext_communities')
    }))
  }

  if (bgp?.large_communities) {
    enriched._large_communities_meta = bgp.large_communities.map((community) => ({
      community,
      meta: lookupCommunityMeta(community, 'large_communities')
    }))
  }

  return enriched
}

/**
 * Fetch route data from birdwatcher API
 */
export async function fetchRouteData(ipOrPrefix: string): Promise<RouteFetchResult> {
  // Validate input
  const validation = validateIpOrPrefix(ipOrPrefix)
  if (!validation.isValid) {
    return {
      apiMeta: { error: validation.errorMessage },
      routes: [],
      statusCode: 400
    }
  }

  const config = getConfig()

  if (!config.birdwatcherUrl) {
    return {
      apiMeta: { error: 'BIRDWATCHER_URL not set' },
      routes: [],
      statusCode: 500
    }
  }

  // Select route table based on IP version
  const routeTable = validation.isIpv4
    ? config.birdwatcherRouteTable4
    : config.birdwatcherRouteTable6

  if (!routeTable) {
    return {
      apiMeta: { error: 'BIRDWATCHER_ROUTE_TABLE not set' },
      routes: [],
      statusCode: 500
    }
  }

  const url = buildRouteUrl(config.birdwatcherUrl, ipOrPrefix, routeTable)

  try {
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(30000)
    })

    if (!response.ok) {
      if (response.status === 404 || response.status === 500) {
        return {
          apiMeta: { message: `No routes found for '${ipOrPrefix}'` },
          routes: [],
          statusCode: 404
        }
      }

      return {
        apiMeta: { error: `HTTP error: ${response.status}` },
        routes: [],
        statusCode: 502
      }
    }

    const data = (await response.json()) as ApiResponse

    if (data.error) {
      return {
        apiMeta: { error: data.error },
        routes: [],
        statusCode: 502
      }
    }

    const apiMeta = {
      version: data.api?.Version,
      cached: data.cached_at,
      ttl: data.ttl,
      resultFromCache: data.api?.result_from_cache
    }

    const routes = data.routes || []
    const enriched = routes.map(enrichRoute)

    return { apiMeta, routes: enriched }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error)
    return {
      apiMeta: { error: errorMessage },
      routes: [],
      statusCode: 502
    }
  }
}
