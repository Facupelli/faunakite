# Architecture

The repository contains `astro/` (public website) and `studio-faunakite/` (Sanity Studio).

The website prerenders marketing and news pages. Booking and verification routes run on demand. React islands provide client-side interactivity.

Astro fetches Sanity content at build time: News (`news`), Aliados (`ally`), kite camps (`kitecamp`), and Team (`teamMember`). A published news catalog determines eligible localized articles, their routes and translation relationships.

Sanity's production deploy webhook filters changes by document type (`_type`), includes `teamMember`, and ignores drafts. It sends GitHub's `deploy-trigger` repository dispatch to rebuild and deploy the site to Cloudflare Workers. When adding a CMS type, include it in the webhook filter if publishing it should update the site.

## Routing and SEO

- Canonical origin: `https://faunakite.com`.
- Spanish homepage: `/`; English homepage: `/en/`.
- Localized marketing pages use `/es/` and `/en/` prefixes and trailing slashes.
- Shared route identity drives canonical URLs, language switching and navigation. Article translations are paired by Sanity document ID, not slug.
- Only complete, indexable public pages belong in the sitemap. Transactional routes are not indexable.
- Preserve existing booking and verification URLs. Cloudflare handles host and HTTPS redirects.
