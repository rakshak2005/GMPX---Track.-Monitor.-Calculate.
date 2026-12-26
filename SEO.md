# IPOX SEO

Centralized metadata is implemented in `client/src/seo.tsx`, with baseline crawl metadata in `client/index.html`, public discovery routes, and private dashboard routes.

Set `VITE_CANONICAL_URL` to the verified production origin before deployment and replace the placeholder origin in `client/public/robots.txt` and `client/public/sitemap.xml`. Dynamic IPO URLs should be added by the production data/sitemap layer when available.

Use Google Search Console to verify ownership, submit `/sitemap.xml`, inspect key URLs, and monitor indexing, canonical selection, impressions, clicks, CTR and position.

Known limitation: this remains client-rendered; dynamic IPO content and route metadata populate after JavaScript execution. Reliable initial HTML for every dynamic IPO requires SSR/SSG or prerendering.
