# lg42

Looking Glass in dn42, using birdwatcher.

## Development

```bash
npm install -g corepack@latest
corepack enable
corepack prepare yarn@stable --activate
yarn install
yarn dev
```

Copy `.env.example` to `.env` when you need to override the default birdwatcher endpoint.
The browser talks to the local `/api/routes` proxy; it does not call birdwatcher directly.

## Configuration

| Variable                   | Default                      | Description                            |
| -------------------------- | ---------------------------- | -------------------------------------- |
| `BIRDWATCHER_URL`          | `https://lg-api.nia.dn42`    | Server-side birdwatcher API base URL   |
| `BIRDWATCHER_ROUTE_TABLE4` | `master4`                    | IPv4 route table                       |
| `BIRDWATCHER_ROUTE_TABLE6` | `master6`                    | IPv6 route table                       |
| `BIRDWATCHER_MAX_ROUTES`   | `50`                         | Maximum routes printed by the MCP tool |
| `NUXT_PUBLIC_SITE_TITLE`   | `lookingglass42`             | Site title                             |
| `NUXT_PUBLIC_SITE_DESCR`   | `DN42 Looking Glass`         | Site description                       |
| `NUXT_PUBLIC_SITE_FOOTER`  | `dn42 Network Looking Glass` | Footer text                            |
| `NUXT_PUBLIC_SITE_URL`     | `https://lg.nia.dn42`        | Canonical URL used by robots/sitemap   |

## License

AGPL-v3
