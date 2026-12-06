// Runs after `vite build`. Writes into dist/:
//  - sitemap.xml and robots.txt
//  - one static HTML file per page (home sections, every product, every article) with its own
//    <title>, description, canonical, Open Graph tags and JSON-LD, so search engines and social
//    previews see correct data even before JavaScript runs. React still takes over in the browser.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const dist = path.join(root, "dist");
const TWITTER = (process.env.TWITTER_HANDLE || "").replace(/^@/, "").trim();
const SITE = (process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "")).replace(/\/$/, "");
const read = (f) => JSON.parse(fs.readFileSync(path.join(root, "src/data/static", f), "utf8"));
let template = fs.readFileSync(path.join(dist, "index.html"), "utf8");
// Stylesheets must not block the first paint. Each one is preloaded (high priority) and attached with
// media="print"; src/main.jsx switches it to "all" once it has arrived and only then starts React,
// so the page never shows unstyled. <noscript> keeps it working without JavaScript.
template = template.replace(/<link rel="stylesheet"([^>]*?)href="([^"]+\.css)"([^>]*)>/g, (m, a, href, b) => {
  const cors = /crossorigin/.test(a + b) ? " crossorigin" : "";
  return `<link rel="preload" as="style" href="${href}"${cors}><link rel="stylesheet" media="print" data-async-css href="${href}"${cors}><noscript><link rel="stylesheet" href="${href}"></noscript>`;
});

const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const clip = (s = "", n = 155) => { const t = String(s).replace(/\s+/g, " ").replace(/[#*_`>]/g, "").trim(); return t.length > n ? t.slice(0, n - 1).trimEnd() + "…" : t; };
const abs = (p) => (!p ? `${SITE}/og-image.png` : /^https?:/.test(p) ? p : `${SITE}${p.startsWith("/") ? "" : "/"}${p}`);
const fa = (o) => (o && typeof o === "object" ? o.fa || o.en || "" : o || "");
const en = (o) => (o && typeof o === "object" ? o.en || o.fa || "" : o || "");

function page({ route, title, description, image, type = "website", jsonLd }) {
  let html = template;
  // X/Twitter handle (optional): set TWITTER_HANDLE (without @) in the Vercel environment variables
  html = TWITTER
    ? html.replace(/<!--\/?TWITTER-HANDLE-->/g, "").replace(/__TWITTER__/g, TWITTER)
    : html.replace(/<!--TWITTER-HANDLE-->[\s\S]*?<!--\/TWITTER-HANDLE-->/g, "");
  // pre-loaded hero image + text skeleton belong to the home page only
  html = route === "/" ? html.replace(/<!--\/?HOME-ONLY-->\n?/g, "") : html.replace(/<!--HOME-ONLY-->[\s\S]*?<!--\/HOME-ONLY-->\n?/g, "");
  const url = `${SITE}${route === "/" ? "/" : route}`;
  const full = `${title} | Apple Store`;
  const set = (re, val) => { html = html.replace(re, val); };
  set(/<title>[\s\S]*?<\/title>/, `<title>${esc(route === "/" ? title : full)}</title>`);
  set(/<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${esc(description)}" />`);
  set(/<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${esc(url)}" />`);
  set(/<meta property="og:type" content="[^"]*"\s*\/?>/, `<meta property="og:type" content="${type}" />`);
  set(/<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${esc(full)}" />`);
  set(/<meta property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${esc(description)}" />`);
  set(/<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${esc(url)}" />`);
  set(/<meta property="og:image" content="[^"]*"\s*\/?>/, `<meta property="og:image" content="${esc(abs(image))}" />`);
  set(/<meta name="twitter:title" content="[^"]*"\s*\/?>/, `<meta name="twitter:title" content="${esc(full)}" />`);
  set(/<meta name="twitter:description" content="[^"]*"\s*\/?>/, `<meta name="twitter:description" content="${esc(description)}" />`);
  set(/<meta name="twitter:image" content="[^"]*"\s*\/?>/, `<meta name="twitter:image" content="${esc(abs(image))}" />`);
  // the 1200x630 size only describes the default social image
  if (image) html = html.replace(/\s*<meta property="og:image:(width|height)" content="\d+"\s*\/?>/g, "");
  if (jsonLd) html = html.replace("</head>", `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>\n  </head>`);
  const out = route === "/" ? path.join(dist, "index.html") : path.join(dist, route, "index.html");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
}

const today = new Date().toISOString().slice(0, 10);
const urls = [];

/* ── main sections ── */
const sections = [
  ["/", "Apple Store | فروشگاه اپل و سامسونگ", "فروشگاه تخصصی محصولات اپل و سامسونگ: آیفون، آیپد، مک‌بوک، اپل واچ، گلکسی و لوازم جانبی، به‌همراه مقالات و بررسی‌ها."],
  ["/products", "محصولات اپل", "فهرست کامل محصولات اپل: آیفون، آیپد، مک‌بوک، ایرپاد و اپل واچ."],
  ["/samsung", "محصولات سامسونگ", "گوشی، تبلت و لپ‌تاپ سامسونگ گلکسی با قیمت و مشخصات."],
  ["/accessories", "لوازم جانبی", "کیف، قاب، شارژر، کابل و لوازم جانبی گوشی و تبلت."],
  ["/blog", "مقالات و بررسی‌ها", "مقالات و بررسی‌های تخصصی محصولات اپل و سامسونگ."],
  ["/about", "درباره ما", "درباره فروشگاه اپل و راه‌های ارتباطی."],
  ["/apple-products/iphone", "آیفون", "مشاهده همه مدل‌های آیفون، مشخصات و مقایسه."],
  ["/apple-products/watch", "اپل واچ", "بررسی و مشخصات مدل‌های اپل واچ."],
  ["/apple-products/ipad", "آیپد", "مشاهده مدل‌های آیپد و مشخصات."],
  ["/apple-products/macbook", "مک‌بوک", "مشاهده مدل‌های مک‌بوک ایر و پرو."],
  ["/apple-products/airpods", "ایرپاد", "مشاهده مدل‌های ایرپاد و هدفون‌های اپل."],
  ["/privacy", "حریم خصوصی", "سیاست حریم خصوصی و ذخیره‌سازی اطلاعات در مرورگر."],
  ["/terms", "قوانین استفاده", "شرایط استفاده از سایت و ثبت درخواست سفارش."],
];
const homeGraph = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": `${SITE}/#website`, url: `${SITE}/`, name: "Apple Store | فروشگاه اپل", inLanguage: ["fa", "en"] },
    { "@type": "WebPage", "@id": `${SITE}/#webpage`, url: `${SITE}/`, name: "Apple Store | فروشگاه اپل و سامسونگ", isPartOf: { "@id": `${SITE}/#website` }, inLanguage: "fa" },
  ],
};
for (const [route, title, description] of sections) {
  page({ route, title, description, ...(route === "/" ? { jsonLd: homeGraph } : {}) });
  urls.push({ loc: route, priority: route === "/" ? "1.0" : "0.8" });
}

/* ── products ── */
const products = read("products.json");
for (const p of products) {
  const name = `${fa(p.name)} | ${en(p.name)}`;
  const description = clip(fa(p.description) || en(p.description) || `${fa(p.name)} — ${p.brand}`);
  const route = `/product/${p.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: fa(p.name),
    alternateName: en(p.name),
    description,
    image: abs(p.thumbnail),
    brand: { "@type": "Brand", name: p.brand },
    category: p.category,
    ...(p.price ? { offers: { "@type": "Offer", url: `${SITE}${route}`, priceCurrency: "IRR", price: String(Math.round(p.price * 10)), ...(p.inStock === true ? { availability: "https://schema.org/InStock" } : {}) } } : {}),
  };
  page({ route, title: name, description, image: p.thumbnail, type: "product", jsonLd });
  urls.push({ loc: route, priority: "0.7", lastmod: (p.updatedAt || "").slice(0, 10) || today });
}

/* ── articles ── */
const articles = read("articles.json");
for (const a of articles) {
  if (a.active === false) continue;
  const title = fa(a.title) || en(a.title);
  const description = clip(fa(a.excerpt) || en(a.excerpt) || title);
  const route = `/blog/${a.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    image: abs(a.cover),
    datePublished: a.publishDate,
    dateModified: (a.updatedAt || a.publishDate || "").slice(0, 10),
    author: { "@type": "Person", name: typeof a.author === "string" ? a.author : "Apple Store" },
    mainEntityOfPage: `${SITE}${route}`,
  };
  page({ route, title, description, image: a.cover, type: "article", jsonLd });
  urls.push({ loc: route, priority: "0.6", lastmod: (a.updatedAt || a.publishDate || "").slice(0, 10) || today });
}

/* ── sitemap + robots ── */
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
  .map((u) => `  <url><loc>${esc(SITE + u.loc)}</loc><lastmod>${u.lastmod || today}</lastmod><priority>${u.priority}</priority></url>`)
  .join("\n")}\n</urlset>\n`;
if (SITE) fs.writeFileSync(path.join(dist, "sitemap.xml"), sitemap);
fs.writeFileSync(path.join(dist, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /cart\nDisallow: /checkout\n${SITE ? `\nSitemap: ${SITE}/sitemap.xml\n` : ""}`);
/* ── llms.txt (a Markdown guide for AI assistants) ── */
const L = (p) => `${SITE}${p}`;
fs.writeFileSync(
  path.join(dist, "llms.txt"),
  `# Apple Store | فروشگاه اپل و سامسونگ

> Bilingual (Persian/English) store and magazine for Apple and Samsung products: iPhone, iPad, MacBook, Apple Watch, Galaxy phones and accessories, with reviews and guides.

## Main pages

- [Home](${L("/")}): featured products and the newest Apple releases
- [iPhone](${L("/apple-products/iphone")}): all iPhone models, including iPhone 18 Pro and iPhone Duo
- [Apple Watch](${L("/apple-products/watch")}): Apple Watch models and specifications
- [iPad](${L("/apple-products/ipad")}): iPad models
- [MacBook](${L("/apple-products/macbook")}): MacBook Air and Pro
- [Samsung](${L("/samsung")}): Galaxy phones, tablets and laptops
- [Accessories](${L("/accessories")}): cases, chargers, cables and audio

## Articles

- [Articles and reviews](${L("/blog")}): in-depth reviews and buying guides

## Optional

- [About us](${L("/about")})
- [Privacy policy](${L("/privacy")})
`
);
console.log(`SEO: ${urls.length} pages prepared${SITE ? ` for ${SITE}` : " (no SITE_URL: sitemap skipped, canonical tags relative)"}`);
