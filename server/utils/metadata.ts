/**
 * Metadata utilities for router and community information
 * Uses the shared config loader and community matcher.
 */

import type { CommunityMeta, CommunityValue, RouterInfo } from '~/types/api'
import { loadCommunities, loadMappings, loadRouters } from '@/utils/loadConfig'
import { createCommunityMatcher } from '@/utils/community'
import { normalizeIp } from '~/utils/validateIp'

const routers: Record<string, RouterInfo> = Object.fromEntries(
  Object.entries(loadRouters()).map(([ip, info]) => [normalizeIp(ip), info])
)

const communities = loadCommunities()
const mappings = loadMappings()
const getCommunity = createCommunityMatcher(communities, mappings)

/**
 * Get router metadata by IP
 */
export function getRouterMeta(ip: string): RouterInfo | undefined {
  return routers[normalizeIp(ip)]
}

/**
 * Get community metadata
 */
export function getCommunityMeta(community: CommunityValue): CommunityMeta | undefined {
  return getCommunity(community, 'communities')
}

/**
 * Get extended community metadata
 */
export function getExtCommunityMeta(community: CommunityValue): CommunityMeta | undefined {
  return getCommunity(community, 'ext_communities')
}

/**
 * Get large community metadata
 */
export function getLargeCommunityMeta(community: CommunityValue): CommunityMeta | undefined {
  return getCommunity(community, 'large_communities')
}
