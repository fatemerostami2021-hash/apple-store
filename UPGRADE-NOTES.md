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

## upgrade4 (header, hero, featured, speed)
- Header: minimal bar (logo, nav, search, language, theme, cart). On phones only logo/search/cart/menu; language + theme are inside the menu. Search now finds products and articles.
- Hero: product image and video share ONE frame, no more big gap under the header; autoplay with CSS progress bar; bigger fonts.
- Featured products: cards no longer start invisible (that was the "disappearing gallery"); gallery autoplays by itself on all screens.
- Blank page after deploy FIXED: the PWA service worker kept old HTML/JS. Now pages load network-first and nothing stale is precached.
- Fonts: the three IRANYekanX .woff2 files in the repo were 0 bytes (broken). The site now uses the free Vazirmatn font under the same family name.
- Images: 60 big PNG/JPG converted to WebP (-3.5 MB); wrong paths fixed (galexy/galaxy S26 404); missing /images/placeholder.png created.
- Backend is not needed: data comes from src/data/static.

## upgrade5 (article contents list)
- The "Contents" list in the article sidebar always used the Persian text. It now follows the article language (English article -> English list, Persian -> Persian), including the labels and the author name.
- Article headings now get ids (sec-0, sec-1, ...), so clicking an item scrolls to it and the active item highlights while scrolling. Both were broken before.

## upgrade6 (light theme header)
- Root cause of the pale hamburger/search in the light theme: Tailwind v4 ignores darkMode:"class", so every dark: style followed the phone/PC colour setting instead of the site's theme button. index.css now has @custom-variant dark tied to the .dark class (fixes this everywhere on the site, not only the header).
- Store name next to the logo is smaller (15px on phones, 18px on desktop) and icons are darker/bolder.
