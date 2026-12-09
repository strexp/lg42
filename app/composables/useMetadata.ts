import type {
  CommunityDescriptor,
  CommunityMeta,
  CommunityType,
  CommunityValue,
  RouterInfo
} from '~/types/api'
import { createCommunityMatcher } from '~/utils/community'
import { normalizeIp } from '~/utils/validateIp'

interface LoadedMetadata {
  routers: Record<string, RouterInfo>
  communities: CommunityDescriptor
  mappings: Record<string, Record<string, string>>
}

const EMPTY_COMMUNITIES: CommunityDescriptor = {
  communities: [],
  ext_communities: [],
  large_communities: []
}

const UNKNOWN_ROUTER: RouterInfo = {
  name: 'Unknown Router',
  country: '',
  location: 'Unknown Location'
}

// Shared across requests: loading config is read-only, so one promise is enough.
let loadPromise: Promise<LoadedMetadata> | null = null

function loadMetadata(): Promise<LoadedMetadata> {
  loadPromise ??= import('@/utils/loadConfig')
    .then(({ loadCommunities, loadMappings, loadRouters }) => ({
      routers: loadRouters(),
      communities: loadCommunities(),
      mappings: loadMappings()
    }))
    .catch((error) => {
      loadPromise = null
      throw error
    })

  return loadPromise
}

export const useMetadata = () => {
  const loaded = useState<boolean>('metadata:loaded', () => false)
  const routers = useState<Record<string, RouterInfo>>('metadata:routers', () => ({}))
  const communities = useState<CommunityDescriptor>('metadata:communities', () => EMPTY_COMMUNITIES)
  const mappings = useState<Record<string, Record<string, string>>>('metadata:mappings', () => ({}))

  const matcher = computed(() => createCommunityMatcher(communities.value, mappings.value))

  const ensureMetadata = async () => {
    if (loaded.value) return

    const data = await loadMetadata()
    if (loaded.value) return

    routers.value = data.routers
    communities.value = data.communities
    mappings.value = data.mappings
    loaded.value = true
  }

  const getRouterInfo = (nextHop: string): RouterInfo => {
    return routers.value[normalizeIp(nextHop)] ?? UNKNOWN_ROUTER
  }

  // Helper: Convert Country Code to Flag Emoji
  const getFlag = (cc: string) => {
    if (!cc) return '🌐'
    const codePoints = cc
      .toUpperCase()
      .split('')
      .map((char) => 127397 + char.charCodeAt(0))
    return String.fromCodePoint(...codePoints)
  }

  const getCommunityMeta = (
    value: CommunityValue,
    type: CommunityType
  ): CommunityMeta | undefined => {
    return matcher.value(value, type)
  }

  return {
    ensureMetadata,
    getRouterInfo,
    getFlag,
    getCommunityMeta
  }
}
