# Upgrade stage 1+2 (front-only storefront)
- Data is bundled: `npm run data:build` regenerates src/data/static from backend/backup-before-reset.json
- Feature flags: src/config/features.js
- WhatsApp number: src/config/features.js (WHATSAPP_NUMBER)
- Images: `npm run images:optimize` (in-place, same names)
- Old admin/backups moved to _archive/ (not shipped to the site)

## Stage 3: support chat + brand strip
- Floating left social sidebar removed; right-side widget is now an online assistant (src/components/chat/SupportChat.jsx, engine: src/lib/siteAssistant.js). It answers from site products/articles/FAQ in fa/en. Not a generative AI.
- Brand strip speed: --brand-duration in src/styles/brand-wave-slider.css (140s desktop, 110s mobile).

## Stage 4: speed, SEO, PWA, fonts, cookie notice
- Hero video 2.7MB -> 1.0MB (same file name) + poster image; inactive slides no longer preload it.
- Bigger base font (17px phones / 18px tablet+desktop); tiny 8-11px text raised to 12px (src/index.css).
- Apple favicon + PWA icons + social image: `npm run icons` (scripts/generate-icons.mjs).
- PWA (installable, offline shell, caches images): vite.config.js (vite-plugin-pwa).
- SEO: `npm run build` also runs scripts/postbuild-seo.mjs -> per-page static HTML with title/description/canonical/OG/JSON-LD for all 111 pages + sitemap.xml + robots.txt. Domain comes from SITE_URL or Vercel's production domain automatically.
- Cookie notice (src/components/ui/CookieNotice.jsx) and /privacy, /terms pages (src/pages/legal/LegalPage.jsx). Legal text is a plain template: have it reviewed before relying on it.

## Stage 5: professional search
- Old header search only scanned a stale articles file (title+summary). Replaced by a full engine: src/lib/searchEngine.js
  (products, articles incl. full text, pages; Persian+English in one index; typo tolerance; synonyms).
- Mega menu overlay: src/components/search/SearchOverlay.jsx (categories, popular + recent searches, products, latest articles;
  results with tabs, highlighting, keyboard navigation; Ctrl/Cmd+K or "/" opens it). Full results page: /search?q=...
- Article image paths that never existed now fall back to the article cover (scripts/build-static-data.mjs).
