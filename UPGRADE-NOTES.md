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

## upgrade7 (filter bar, hero dots, product images)
- Hero: removed the dots under the slider and the rotating text ring that overlapped the image.
- Filter bar rebuilt: one clean row with icons ([All] | Apple, Samsung | Phone, Tablet, Laptop, Watch, Accessory). It swipes sideways on phones, no backend call.
- Watch products had the "iPhone 17 Pro" ad as their picture, so the Watch filter showed no watches. Now they use /assets/watch/*. "Apple Watch Series 10" is renamed "Series 12" (that is what the picture and the article are; slug unchanged).
- MacBook Pro M4 had an iPad picture -> now /assets/macbook/macbook-pro.webp. iPhone 16 / iPhone 17 pictures were swapped (the file named iphone-16 shows the 16 Pro). S24 Ultra uses its own picture.
- Removed the duplicate "Tempered Glass Screen Protector" (it used the case picture). "SCOMMRCL Premium Accessory" is now "Samsung Wireless Earbuds (Rose)" because the picture shows Samsung earbuds.
- STILL NEEDS REAL PHOTOS: Galaxy S24, Galaxy S24 Plus (both files show the S24 Ultra with S Pen), iPhone 17 (plain). Put new files in public/assets and change "thumbnail" in src/data/static/products.json.

## upgrade8 (Store page + "New" slider)
- Header/menu: "Home" is now "Store" (فروشگاه in Persian). Text lives in src/locales/en.json and fa.json (menu.home).
- New compact "NEW" slider above the hero: image, short info, price, Buy / View product buttons and related products. Autoplay, swipe on phones, no dots.
- Which products are shown: edit src/data/newArrivals.js (slug + related slugs).
- Two products were added to src/data/static/products.json: iPhone 18 Pro Max and Galaxy S26 Ultra. THE PRICES ARE PLACEHOLDERS (110,000,000 and 105,000,000 Toman) - change "price" there.

## upgrade9 (NEW slides inside the original hero)
- The extra "NEW" slider above the hero is removed (and the two products I had invented for it: iPhone 18 Pro Max, Galaxy S26 Ultra).
- The original hero (image + video in one frame) is the first section again, and its FIRST TWO slides are now iPhone 18 Pro and iPhone Duo with a "NEW / جدید" badge. Data: src/data/static/slides.json (order -2 and -1). Images: public/images/hero-slider-home/new-iphone-18-pro.webp and new-iphone-duo.webp.
- Facts used (Apple event, 9 Sept 2026): iPhone 18 Pro from $1,199, A20 Pro, new burgundy finish, on sale 18 Sept; iPhone Duo = first foldable iPhone, from $1,999, 7.6-inch inner display. Prices are US launch prices in dollars. The button opens /apple-products/iphone.

## upgrade10 (flags, new iPhones as products, marketplace-style product page)
- Language button: country flags (inline SVG, works on Windows) + small menu "فارسی / English". Phone menu has two flag buttons.
- iPhone 18 Pro and iPhone Duo are real products now (status "coming-soon", no Toman price). Their hero slides open the product page. The iPhone page has a "NEW" strip at the top.
- Product page rebuilt: gallery | key features | buy box, similar products, tabs (Overview / Specifications / Reviews). Coming-soon products show "Notify me" (email saved in the browser for now, a real list needs the backend later).
- Specs/highlights live in src/data/static/products.json ("specs", "highlights" per language). Products without specs show brand/category/status.
- Fixed: the page jumped down ~180px on load (filter bar scrolled itself into view); the sticky header stopped sticking while the phone menu was open.

## upgrade11 (install popup + screenshot/fade fixes)
- NEW install popup for phones: Android / Samsung Internet / Chrome get a real one-tap "Install app" button; iPhone Safari gets the 3 steps (Share -> Add to Home Screen). It appears ~4 s after the cookie notice is answered, "Not now" hides it for 7 days, and it never shows when the app is already installed. Component: src/components/ui/InstallPrompt.jsx. NOTE: it only shows in the browser, not inside the already-installed app.
- Screenshot/fade fix: product cards on the Store page used "hidden until scrolled into view" animations (opacity 0), so full-page screenshot tools caught them blank or half-faded. They are visible from the start now, and the Featured gallery images load immediately.
- The two new iPhones show "Coming soon" instead of "0 Toman" on the Store page and the Apple products list, and their Buy button is disabled.

## upgrade12 (security, speed, accessibility, cookie, welcome popup, scroll)
- Security headers in vercel.json: Content-Security-Policy (incl. Trusted Types), X-Frame-Options + frame-ancestors (no embedding), Cross-Origin-Opener-Policy, Referrer-Policy, Permissions-Policy, nosniff, HSTS. Tested on all pages in fa/en with the real headers: zero violations. IF YOU ADD A BACKEND OR EXTERNAL SERVICE: add its address to connect-src (API) / img-src / script-src in vercel.json, otherwise the browser blocks it.
- Trusted Types policies live in src/lib/trustedTypes.js (article HTML is cleaned by DOMPurify first).
- Speed: hero image is preloaded and also placed in the first HTML (found immediately instead of after JS); promo video + hero auto-rotation start on the first touch/scroll/click or after 12 s; framer-motion loaded lazily (-46 KB); cache headers for /assets, /images, /fonts.
- Accessibility 100: text colours fixed for light and dark, icon-only buttons named, decorative icons hidden from screen readers, video has a captions track (public/assets/video/hero-captions.vtt, says "no speech").
- SEO/AI: robots + author meta, full Twitter tags, WebSite + WebPage schema on the home page, real text + links inside the first HTML, /llms.txt (generated at build). /.well-known/* now returns 404 instead of the app page.
- New cookie banner (phone: bottom sheet, desktop: card) with "Accept all" / "Essential only" and a details list. The choice is stored in cookie_notice_v1 as {choice, at}.
- Welcome popup when the INSTALLED app opens (image: public/images/pwa/welcome.webp). Shows once per launch, tap to skip, never in a normal browser tab.
- Every click on a link now opens the page from the top (header, footer, cards, same-page links). Back/forward buttons keep the browser's scroll.
- The "PWA install" popup now waits for the cookie answer (as before).

## upgrade13 (speed round 2 + Greadme meta tags)
- Stylesheets no longer block the first paint: they are preloaded (high priority) and React starts as soon as they arrive (src/main.jsx, scripts/postbuild-seo.mjs). Nothing shows unstyled; if the CSS is very slow the app still starts after 4 s.
- All remaining PNG/JPG images (51 more) are WebP; every <img> now has width + height; the two new iPhones use small 640px thumbnails in cards; the hero picture picks the right size for the real display width.
- registerSW.js is deferred; chat button and install popup load after the page (the install event is kept in window.__installPrompt so it is never missed).
- Meta tags: creator, publisher, keywords added. Twitter site/creator are added automatically when the environment variable TWITTER_HANDLE (without @) is set in Vercel (Settings -> Environment Variables), then redeploy.

## upgrade14 (speed round 3)
- Home page: the Apple section, Samsung section and brand logos are rendered a moment AFTER the first screen (when the browser is idle or the visitor scrolls near them, src/components/ui/Defer.jsx). They are in the page ~1 s after load, so screenshots and search engines still see them. Brand icons and the quick-view window are now separate files loaded on demand: main JavaScript went from 102 KB to 77 KB (gzip).
- Images: smaller, right-sized versions (320/640/1000) for the two new iPhones; the new iPhone cards pick the small one; logo and banner re-compressed.
- To reach Greadme Meta Tags 100 the site needs a real X (Twitter) username: set TWITTER_HANDLE (without @) in Vercel -> Settings -> Environment Variables and redeploy. The build then adds twitter:site and twitter:creator.

## upgrade15
- The Instagram link (https://www.instagram.com/fateme.rosttamii, the one already in the footer) is now also in the site's structured data ("sameAs" in the Store schema), which is the correct place for social profiles. The twitter:site / twitter:creator tags are NOT filled with it (X expects an X username); they stay off until TWITTER_HANDLE is set.
