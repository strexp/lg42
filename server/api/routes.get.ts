import { fetchRouteData } from '../utils/routes'

export default defineEventHandler(async (event) => {
  // Mark this execution as a cache miss. The Nitro beforeResponse hook turns
  // this into HIT when the route rule served a cached response and the
  // handler was not executed.
  event.context.lgCacheStatus = 'MISS'

  const query = getQuery(event)
  const rawIp = Array.isArray(query.ip) ? query.ip[0] : query.ip

  if (typeof rawIp !== 'string' || !rawIp.trim()) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Missing ip query parameter'
    })
  }

  const ip = rawIp.trim()
  const { apiMeta, routes, statusCode } = await fetchRouteData(ip)

  if (apiMeta.error) {
    throw createError({
      statusCode: statusCode ?? 502,
      statusMessage: apiMeta.error
    })
  }

  if (apiMeta.message || routes.length === 0) {
    throw createError({
      statusCode: 404,
      statusMessage: apiMeta.message || `No routes found for '${ip}'`
    })
  }

  return {
    api: {
      Version: apiMeta.version ?? '',
      result_from_cache: apiMeta.resultFromCache ?? false
    },
    cached_at: apiMeta.cached,
    ttl: apiMeta.ttl ?? '',
    routes
  }
})
