export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('beforeResponse', (event) => {
    if (event.path?.split('?')[0] !== '/api/routes') return

    setHeader(event, 'x-lg-cache', event.context.lgCacheStatus === 'MISS' ? 'MISS' : 'HIT')
    // The local SWR cache is a server-side concern; do not let browsers cache
    // the JSON response and report a stale x-lg-cache value.
    setHeader(event, 'cache-control', 'no-store')
  })
})
