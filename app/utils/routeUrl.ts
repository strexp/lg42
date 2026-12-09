/**
 * Build a birdwatcher route lookup URL.
 *
 * birdwatcher expects prefixes as two path segments (`net` and `mask`),
 * so a CIDR input must be split before constructing the URL.
 */
export function buildRouteUrl(baseUrl: string, ipOrPrefix: string, routeTable: string): string {
  const base = baseUrl.replace(/\/+$/, '')
  const query = ipOrPrefix.trim()
  const table = encodeURIComponent(routeTable)

  if (query.includes('/')) {
    const [net, mask] = query.split('/')
    if (net && mask) {
      return `${base}/route/net/${encodeURIComponent(net)}/mask/${encodeURIComponent(mask)}/table/${table}`
    }
  }

  return `${base}/route/net/${encodeURIComponent(query)}/table/${table}`
}
