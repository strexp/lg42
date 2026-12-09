/**
 * Server-side configuration for the API proxy and MCP birdwatcher
 */

export interface ServerConfig {
  birdwatcherUrl: string
  birdwatcherRouteTable4: string
  birdwatcherRouteTable6: string
  birdwatcherMaxRoutes: number
}

export function getConfig(): ServerConfig {
  const config = useRuntimeConfig()

  // Prefer runtime environment variables over values baked in at build time
  // (the Docker image is built without the deployment's birdwatcher URL).
  const maxRoutes = Number.parseInt(
    String(process.env.BIRDWATCHER_MAX_ROUTES || config.birdwatcherMaxRoutes || '50'),
    10
  )

  return {
    birdwatcherUrl: process.env.BIRDWATCHER_URL || config.birdwatcherUrl || '',
    birdwatcherRouteTable4:
      process.env.BIRDWATCHER_ROUTE_TABLE4 || config.birdwatcherRouteTable4 || 'master4',
    birdwatcherRouteTable6:
      process.env.BIRDWATCHER_ROUTE_TABLE6 || config.birdwatcherRouteTable6 || 'master6',
    birdwatcherMaxRoutes: Number.isFinite(maxRoutes) && maxRoutes > 0 ? maxRoutes : 50
  }
}
