/**
 * Site search engine (runs in the browser, no server).
 * Indexes ALL site content: products, articles (title, summary, full text, tags), and site pages.
 * Works in Persian and English at the same time: Persian brand/product words are converted to a
 * common English form on both sides, so "آیفون", "ایفون" and "iphone" find the same things.
 */

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";

/* Persian transliterations -> canonical English token (applied to documents AND queries) */
const CANON = [
  [/(?:آی|ای)\s*فون/g, " iphone "],
  [/[آا]ی?\s*پد/g, " ipad "],
  [/مک\s*بوک/g, " macbook "],
  [/ای?ر\s*پاد(?:ز)?/g, " airpods "],
  [/اپل\s*واچ/g, " apple watch "],
  [/سامسونگ|سامسونج/g, " samsung "],
  [/گلکسی|گالکسی/g, " galaxy "],
  [/اپل/g, " apple "],
  [/واچ|ساعت(?:\s*هوشمند)?/g, " watch "],
  [/گوشی|موبایل|تلفن\s*همراه/g, " phone "],
  [/لپ\s*تاپ|نوت\s*بوک/g, " laptop "],
  [/تبلت/g, " tablet "],
  [/هدفون|هدست|هندزفری/g, " headphone "],
  [/شارژر/g, " charger "],
  [/کابل/g, " cable "],
  [/کیف|قاب|کاور|گارد/g, " case "],
  [/محافظ\s*صفحه|گلس/g, " screen protector "],
  [/اولترا/g, " ultra "],
  [/پرو/g, " pro "],
  [/مکس/g, " max "],
  [/پلاس/g, " plus "],
  [/فولد/g, " fold "],
  [/فلیپ/g, " flip "],
  [/مینی/g, " mini "],
  [/اس\s*(\d+)/g, " s$1 "],
  [/دوربین/g, " camera "],
  [/باتری/g, " battery "],
  [/مقاله|بررسی|نقد/g, " review "],
  [/قیمت|خرید/g, " "],
  [/لوازم\s*جانبی/g, " accessories "],
];

export function normalize(input = "") {
  let s = String(input)
    .toLowerCase()
    .replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)))
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/ۀ/g, "ه")
    .replace(/[\u200c\u200f\u064b-\u065f]/g, " ");
  for (const [re, to] of CANON) s = s.replace(re, to);
  return s.replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();
}

const STOP = new Set(["و", "در", "به", "از", "که", "این", "را", "با", "برای", "یک", "است", "the", "a", "an", "of", "for", "to", "in", "and", "with", "is"]);
const tokenize = (s) => normalize(s).split(" ").filter((t) => t && !STOP.has(t));
const txt = (v, lang) => (v && typeof v === "object" ? v[lang] || v.en || v.fa || "" : v == null ? "" : String(v));
// article bodies sometimes contain HTML fragments or "[citation:1]" markers; remove them before indexing/snippets
const clean = (v) => String(v || "").replace(/<[^>]*>/g, " ").replace(/\[(?:citation|cite)[^\]]*\]/gi, " ").replace(/&[a-z]+;/gi, " ");
const both = (v) => `${txt(v, "fa")} ${txt(v, "en")}`;

/* ───────────── site pages ───────────── */
const PAGES = [
  { path: "/", fa: "صفحه نخست", en: "Home", kw: "home main خانه" },
  { path: "/products", fa: "همه محصولات اپل", en: "All Apple products", kw: "apple products catalog" },
  { path: "/apple-products/iphone", fa: "آیفون", en: "iPhone", kw: "iphone apple phone" },
  { path: "/apple-products/watch", fa: "اپل واچ", en: "Apple Watch", kw: "apple watch ultra series se" },
  { path: "/apple-products/ipad", fa: "آیپد", en: "iPad", kw: "ipad tablet apple" },
  { path: "/apple-products/macbook", fa: "مک‌بوک", en: "MacBook", kw: "macbook laptop air pro apple" },
  { path: "/apple-products/airpods", fa: "ایرپاد", en: "AirPods", kw: "airpods headphone earbuds apple" },
  { path: "/samsung", fa: "محصولات سامسونگ", en: "Samsung products", kw: "samsung galaxy phone tablet laptop" },
  { path: "/accessories", fa: "لوازم جانبی", en: "Accessories", kw: "accessories case charger cable protector headphone" },
  { path: "/accessories/cases", fa: "قاب و کیف", en: "Cases", kw: "case cover" },
  { path: "/accessories/chargers", fa: "شارژر", en: "Chargers", kw: "charger power adapter" },
  { path: "/accessories/protection", fa: "محافظ صفحه", en: "Screen protection", kw: "screen protector glass" },
  { path: "/accessories/cables", fa: "کابل", en: "Cables", kw: "cable usb lightning" },
  { path: "/accessories/audio", fa: "صوتی", en: "Audio", kw: "audio headphone speaker" },
  { path: "/blog", fa: "مقالات و بررسی‌ها", en: "Articles & reviews", kw: "blog articles reviews news" },
  { path: "/iphone/compare", fa: "مقایسه و سیر تکامل آیفون", en: "iPhone evolution & comparison", kw: "iphone compare evolution history" },
  { path: "/about", fa: "درباره ما و تماس", en: "About & contact", kw: "about contact phone email address shiraz whatsapp telegram instagram" },
  { path: "/cart", fa: "سبد خرید", en: "Cart", kw: "cart basket order checkout" },
  { path: "/privacy", fa: "حریم خصوصی", en: "Privacy policy", kw: "privacy cookies data" },
  { path: "/terms", fa: "قوانین استفاده", en: "Terms of service", kw: "terms conditions rules" },
];

/* ───────────── index ───────────── */
export function buildIndex({ products = [], articles = [] }) {
  const prod = products.map((p) => ({
    type: "product",
    id: p._id || p.slug,
    path: `/product/${p.slug}`,
    raw: p,
    title: normalize(both(p.name)),
    meta: normalize(`${p.brand} ${p.category} ${p.subCategory || ""} ${(p.tags || []).join(" ")}`),
    body: normalize(both(p.description)),
    deep: "",
  }));
  const art = articles
    .filter((a) => a.active !== false)
    .map((a) => ({
      type: "article",
      id: a._id || a.slug,
      path: `/blog/${a.slug}`,
      raw: a,
      title: normalize(both(a.title)),
      meta: normalize(`${a.brand || ""} ${a.category || ""} ${(a.tags || []).join(" ")} ${typeof a.author === "string" ? a.author : ""}`),
      body: normalize(both(a.excerpt)),
      deep: normalize(clean(`${txt(a.content, "fa")} ${txt(a.content, "en")}`)).slice(0, 6000),
    }));
  const pages = PAGES.map((p) => ({
    type: "page",
    id: p.path,
    path: p.path,
    raw: p,
    title: normalize(`${p.fa} ${p.en}`),
    meta: normalize(p.kw),
    body: "",
    deep: "",
  }));
  return { prod, art, pages, all: [...prod, ...art, ...pages] };
}

/* ───────────── matching ───────────── */
function editDistanceLE1(a, b) {
  if (a === b) return true;
  const la = a.length, lb = b.length;
  if (Math.abs(la - lb) > 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i < la && j < lb) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (la > lb) i++; else if (lb > la) j++; else { i++; j++; }
  }
  return edits + (la - i) + (lb - j) <= 1;
}

// how well one query token matches a field: 1 exact word, .8 word prefix, .55 substring, .4 one typo
function tokenScore(t, field) {
  if (!field) return 0;
  const words = field.split(" ");
  let best = 0;
  for (const w of words) {
    if (w === t) return 1;
    if (w.startsWith(t)) best = Math.max(best, 0.8);
    else if (t.length >= 3 && w.includes(t)) best = Math.max(best, 0.55);
    else if (t.length >= 4 && w.length >= 4 && editDistanceLE1(t, w)) best = Math.max(best, 0.4);
  }
  return best;
}

function scoreDoc(doc, tokens, phrase) {
  let total = 0, matched = 0;
  for (const t of tokens) {
    const s = Math.max(tokenScore(t, doc.title) * 10, tokenScore(t, doc.meta) * 6, tokenScore(t, doc.body) * 3, tokenScore(t, doc.deep) * 1);
    if (s > 0) { matched++; total += s; }
  }
  if (!matched) return { score: 0, coverage: 0 };
  if (phrase && doc.title.includes(phrase)) total += 8;
  if (doc.type === "product") total += 1;
  return { score: total, coverage: matched / tokens.length };
}

/**
 * search(query, index) -> { products, articles, pages, total, partial }
 * First requires every word to match; if nothing does, falls back to results matching most words.
 */
export function search(query, index, { limit = 12 } = {}) {
  const tokens = tokenize(query);
  if (!tokens.length) return { products: [], articles: [], pages: [], total: 0, partial: false };
  const phrase = tokens.join(" ");
  const scored = index.all.map((d) => ({ d, ...scoreDoc(d, tokens, phrase) })).filter((x) => x.score > 0);
  let hits = scored.filter((x) => x.coverage === 1);
  let partial = false;
  if (!hits.length) { hits = scored.filter((x) => x.coverage >= 0.5); partial = hits.length > 0; }
  hits.sort((a, b) => b.score - a.score);
  const pick = (type) => hits.filter((x) => x.d.type === type).map((x) => x.d.raw && { ...x.d, raw: x.d.raw });
  const products = pick("product"), articles = pick("article"), pages = pick("page");
  return {
    products: products.slice(0, limit),
    articles: articles.slice(0, limit),
    pages: pages.slice(0, 6),
    total: products.length + articles.length + pages.length,
    counts: { products: products.length, articles: articles.length, pages: pages.length },
    partial,
  };
}

/* snippet from article body around the first matching word (original text, not normalised) */
export function snippet(article, query, lang, len = 110) {
  const body = txt(article.content, lang) || txt(article.content, "en") || txt(article.excerpt, lang);
  const plain = clean(body).replace(/[#*_`>\-|]/g, " ").replace(/\s+/g, " ").trim();
  const q = String(query).trim().toLowerCase().split(/\s+/).filter((w) => w.length > 1);
  const low = plain.toLowerCase();
  for (const w of q) {
    const i = low.indexOf(w);
    if (i >= 0) {
      const start = Math.max(0, i - 35);
      return (start > 0 ? "…" : "") + plain.slice(start, start + len).trim() + "…";
    }
  }
  return "";
}

export function highlightParts(text, query) {
  const FA = "۰۱۲۳۴۵۶۷۸۹";
  const words = String(query).trim().split(/\s+/).filter((w) => w.length > 1).map((w) =>
    w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/[0-9۰-۹]/g, (d) => { const n = FA.includes(d) ? FA.indexOf(d) : Number(d); return `[${n}${FA[n]}]`; }));
  if (!words.length || !text) return [{ t: text || "", hit: false }];
  const re = new RegExp(`(${words.join("|")})`, "gi");
  return String(text).split(re).filter(Boolean).map((t) => ({ t, hit: re.test(t) && (re.lastIndex = 0, true) }));
}

export { PAGES };
