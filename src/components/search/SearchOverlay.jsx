import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { FaSearch, FaTimes, FaApple, FaMobileAlt, FaClock, FaFire, FaNewspaper, FaHeadphones, FaInfoCircle, FaArrowRight, FaLink } from "react-icons/fa";
import { loadSiteData } from "../../lib/siteData";
import { buildIndex, search, highlightParts, snippet } from "../../lib/searchEngine";

const RECENT_KEY = "recent_searches_v1";
const POPULAR = {
  fa: ["آیفون ۱۶", "گلکسی اس ۲۴ اولترا", "اپل واچ اولترا", "مک‌بوک ایر", "ایرپاد", "شارژر", "قاب"],
  en: ["iPhone 16", "Galaxy S24 Ultra", "Apple Watch Ultra", "MacBook Air", "AirPods", "Charger", "Case"],
};
const BROWSE = [
  { path: "/apple-products/iphone", fa: "آیفون", en: "iPhone", icon: FaApple },
  { path: "/apple-products/watch", fa: "اپل واچ", en: "Apple Watch", icon: FaApple },
  { path: "/apple-products/ipad", fa: "آیپد", en: "iPad", icon: FaApple },
  { path: "/apple-products/macbook", fa: "مک‌بوک", en: "MacBook", icon: FaApple },
  { path: "/apple-products/airpods", fa: "ایرپاد", en: "AirPods", icon: FaHeadphones },
  { path: "/samsung", fa: "سامسونگ", en: "Samsung", icon: FaMobileAlt },
  { path: "/accessories", fa: "لوازم جانبی", en: "Accessories", icon: FaHeadphones },
  { path: "/blog", fa: "مقالات", en: "Articles", icon: FaNewspaper },
  { path: "/about", fa: "درباره ما و تماس", en: "About & contact", icon: FaInfoCircle },
];

const readRecent = () => { try { return JSON.parse(localStorage.getItem(RECENT_KEY)) || []; } catch { return []; } };
const writeRecent = (list) => { try { localStorage.setItem(RECENT_KEY, JSON.stringify(list)); } catch { /* ignore */ } };

const Hl = ({ text, q }) => (
  <>
    {highlightParts(text, q).map((p, i) => p.hit ? <mark key={i} className="bg-amber-400/30 text-inherit rounded px-0.5">{p.t}</mark> : <span key={i}>{p.t}</span>)}
  </>
);

export default function SearchOverlay({ onClose }) {
  const { i18n } = useTranslation();
  const lang = i18n.language === "fa" ? "fa" : "en";
  const fa = lang === "fa";
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("all");
  const [active, setActive] = useState(-1);
  const [data, setData] = useState(null);
  const [recent, setRecent] = useState(readRecent);
  const deferred = useDeferredValue(query);

  const t = fa
    ? { ph: "جستجو در محصولات، مقالات و صفحه‌ها…", all: "همه", products: "محصولات", articles: "مقالات", pages: "صفحه‌ها", browse: "دسته‌بندی‌ها", popular: "جستجوهای پرطرفدار", recent: "اخیراً جستجو شده", clear: "پاک کردن", latest: "تازه‌ترین مقالات", featured: "محصولات", none: "نتیجه‌ای پیدا نشد", noneHint: "نوشتن را کوتاه‌تر کنید یا نام محصول را به فارسی یا انگلیسی امتحان کنید.", partial: "نتیجه‌ی دقیقی نبود؛ این موارد نزدیک‌ترند:", seeAll: "دیدن همه‌ی نتایج", close: "بستن", price: "تومان", min: "دقیقه", loading: "در حال بارگذاری…", keys: "↑↓ حرکت · Enter باز کردن · Esc بستن" }
    : { ph: "Search products, articles and pages…", all: "All", products: "Products", articles: "Articles", pages: "Pages", browse: "Browse", popular: "Popular searches", recent: "Recent searches", clear: "Clear", latest: "Latest articles", featured: "Products", none: "No results found", noneHint: "Try a shorter phrase, or the product name in English or Persian.", partial: "No exact match — these are the closest:", seeAll: "See all results", close: "Close", price: "Toman", min: "min", loading: "Loading…", keys: "↑↓ navigate · Enter open · Esc close" };

  useEffect(() => { loadSiteData().then(setData); }, []);
  useEffect(() => {
    inputRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);

  const index = useMemo(() => (data ? buildIndex(data) : null), [data]);
  const q = deferred.trim();
  const res = useMemo(() => (index && q ? search(q, index, { limit: 12 }) : null), [index, q]);

  // flat list used for keyboard navigation
  const items = useMemo(() => {
    if (!res) return [];
    const p = tab === "all" || tab === "products" ? res.products.slice(0, tab === "all" ? 5 : 12) : [];
    const a = tab === "all" || tab === "articles" ? res.articles.slice(0, tab === "all" ? 5 : 12) : [];
    const g = tab === "pages" ? res.pages : [];
    return [...p, ...a, ...g];
  }, [res, tab]);
  useEffect(() => { setActive(-1); }, [q, tab]);
  useEffect(() => { listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" }); }, [active]);

  const remember = useCallback((term) => {
    const v = term.trim();
    if (!v) return;
    const next = [v, ...readRecent().filter((x) => x !== v)].slice(0, 6);
    writeRecent(next); setRecent(next);
  }, []);
  const go = useCallback((path, term) => { remember(term ?? query); onClose(); navigate(path); }, [navigate, onClose, query, remember]);

  const onKeyDown = (e) => {
    if (e.key === "Escape") { e.preventDefault(); onClose(); }
    else if (e.key === "ArrowDown") { e.preventDefault(); setActive((i) => (items.length ? (i + 1) % items.length : -1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => (items.length ? (i <= 0 ? items.length - 1 : i - 1) : -1)); }
    else if (e.key === "Enter") {
      e.preventDefault();
      if (active >= 0 && items[active]) go(items[active].path);
      else if (q) go(`/search?q=${encodeURIComponent(q)}`);
    }
  };

  const name = (p) => (p.name && typeof p.name === "object" ? p.name[lang] || p.name.en : p.name);
  const title = (a) => (a.title && typeof a.title === "object" ? a.title[lang] || a.title.en : a.title);
  const excerpt = (a) => (a.excerpt && typeof a.excerpt === "object" ? a.excerpt[lang] || a.excerpt.en : a.excerpt);
  const price = (p) => (typeof p.price === "number" ? `${p.price.toLocaleString()} ${t.price}` : "");
  const hide = (e) => { e.currentTarget.style.display = "none"; };

  const renderRow = (doc) => {
    const i = items.indexOf(doc);
    const r = doc.raw;
    const isProduct = doc.type === "product";
    const isPage = doc.type === "page";
    const heading = isProduct ? name(r) : isPage ? r[lang] : title(r);
    const sub = isProduct ? price(r) : isPage ? "" : (snippet(r, q, lang) || excerpt(r));
    const img = isProduct ? r.thumbnail : isPage ? null : r.cover;
    return (
      <li key={doc.id} role="option" aria-selected={active === i} id={`s-opt-${i}`}>
        <Link to={doc.path} onClick={() => { remember(query); onClose(); }} onMouseEnter={() => setActive(i)}
          className={`flex items-center gap-3 px-4 py-2.5 transition-colors ${active === i ? "bg-amber-500/10" : "hover:bg-black/5 dark:hover:bg-white/5"}`}>
          {isPage ? (
            <span className="w-11 h-11 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0"><FaLink /></span>
          ) : (
            <span className={`w-11 h-11 rounded-xl bg-gray-100 dark:bg-white/5 overflow-hidden shrink-0 flex items-center justify-center ${isProduct ? "p-1" : ""}`}>
              {img && <img src={img} alt="" loading="lazy" onError={hide} className={`w-full h-full ${isProduct ? "object-contain" : "object-cover"}`} />}
            </span>
          )}
          <span className="flex-1 min-w-0">
            <span className="block text-sm font-bold truncate"><Hl text={heading} q={query} /></span>
            {sub && <span className={`block text-xs truncate ${isProduct ? "text-amber-600 dark:text-amber-400 font-semibold" : "opacity-60"}`}>{isProduct ? sub : <Hl text={sub} q={query} />}</span>}
          </span>
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 shrink-0">
            {isProduct ? r.brand : isPage ? t.pages : r.brand || t.articles}
          </span>
          <FaArrowRight size={12} className={`opacity-40 shrink-0 ${fa ? "rotate-180" : ""}`} />
        </Link>
      </li>
    );
  };

  const tabs = res ? [["all", t.all, res.total], ["products", t.products, res.counts.products], ["articles", t.articles, res.counts.articles], ["pages", t.pages, res.counts.pages]] : [];
  const latest = data?.articles?.slice(0, 3) || [];
  const featured = (data?.products || []).filter((p) => p.thumbnail).slice(0, 4);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <motion.div
        role="dialog" aria-modal="true" aria-label={t.ph} dir={fa ? "rtl" : "ltr"}
        initial={{ y: -24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: "spring", damping: 28, stiffness: 320 }}
        onClick={(e) => e.stopPropagation()}
        className="absolute inset-x-0 top-0 sm:top-14 mx-auto w-full sm:max-w-5xl h-[100dvh] sm:h-auto sm:max-h-[82vh] flex flex-col sm:rounded-3xl overflow-hidden bg-white dark:bg-[#15181e] text-gray-900 dark:text-gray-100 shadow-2xl border border-black/5 dark:border-white/10"
      >
        {/* search field */}
        <div className="flex items-center gap-3 px-4 sm:px-6 py-3 border-b border-black/5 dark:border-white/10">
          <FaSearch className="text-amber-500 shrink-0" />
          <input
            ref={inputRef} value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={onKeyDown}
            placeholder={t.ph} aria-label={t.ph} role="combobox" aria-expanded={!!res} aria-controls="s-list" aria-activedescendant={active >= 0 ? `s-opt-${active}` : undefined}
            autoComplete="off" enterKeyHint="search" maxLength={120}
            className="flex-1 min-w-0 bg-transparent outline-none text-base sm:text-lg py-2 placeholder:opacity-50"
          />
          {query && <button type="button" onClick={() => { setQuery(""); inputRef.current?.focus(); }} aria-label={t.clear} className="opacity-50 hover:opacity-100 text-sm">{t.clear}</button>}
          <button type="button" onClick={onClose} aria-label={t.close} className="w-9 h-9 shrink-0 rounded-full bg-black/5 dark:bg-white/10 hover:bg-amber-500 hover:text-black flex items-center justify-center"><FaTimes size={14} /></button>
        </div>

        <div ref={listRef} className="flex-1 overflow-y-auto overscroll-contain">
          {!data && q && <p className="p-8 text-center opacity-60 text-sm">{t.loading}</p>}

          {/* ─── mega menu (before typing) ─── */}
          {!q && (
            <div className="grid gap-6 p-5 sm:p-7 md:grid-cols-3">
              <section>
                <h3 className="text-xs font-bold tracking-wide opacity-60 mb-3">{t.browse}</h3>
                <ul className="space-y-1">
                  {BROWSE.map(({ path, fa: f, en: e, icon: Icon }) => (
                    <li key={path}>
                      <Link to={path} onClick={onClose} className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-amber-500/10 transition-colors text-sm font-semibold">
                        <Icon className="text-amber-500 shrink-0" /> {fa ? f : e}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>

              <section>
                <h3 className="text-xs font-bold tracking-wide opacity-60 mb-3 flex items-center gap-2"><FaFire className="text-amber-500" />{t.popular}</h3>
                <div className="flex flex-wrap gap-2 mb-5">
                  {POPULAR[lang].map((w) => (
                    <button key={w} type="button" onClick={() => { setQuery(w); inputRef.current?.focus(); }} className="px-3 py-1.5 text-sm rounded-full bg-black/5 dark:bg-white/10 hover:bg-amber-500 hover:text-black transition-colors">{w}</button>
                  ))}
                </div>
                {recent.length > 0 && (
                  <>
                    <h3 className="text-xs font-bold tracking-wide opacity-60 mb-2 flex items-center justify-between">
                      <span className="flex items-center gap-2"><FaClock />{t.recent}</span>
                      <button type="button" onClick={() => { writeRecent([]); setRecent([]); }} className="font-normal underline">{t.clear}</button>
                    </h3>
                    <ul className="space-y-1">
                      {recent.map((w) => (
                        <li key={w}><button type="button" onClick={() => setQuery(w)} className="text-sm px-2 py-1 rounded-lg hover:bg-amber-500/10 w-full text-start">{w}</button></li>
                      ))}
                    </ul>
                  </>
                )}
                <h3 className="text-xs font-bold tracking-wide opacity-60 mt-5 mb-3">{t.featured}</h3>
                <ul className="grid grid-cols-2 gap-2">
                  {featured.map((p) => (
                    <li key={p._id}>
                      <Link to={`/product/${p.slug}`} onClick={onClose} className="flex items-center gap-2 p-2 rounded-xl bg-black/5 dark:bg-white/5 hover:ring-1 hover:ring-amber-500">
                        <img src={p.thumbnail} alt="" loading="lazy" onError={hide} className="w-9 h-9 object-contain shrink-0" />
                        <span className="text-xs font-semibold line-clamp-2">{name(p)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>

              <section>
                <h3 className="text-xs font-bold tracking-wide opacity-60 mb-3">{t.latest}</h3>
                <ul className="space-y-2">
                  {latest.map((a) => (
                    <li key={a.slug}>
                      <Link to={`/blog/${a.slug}`} onClick={onClose} className="flex gap-3 p-2 rounded-xl hover:bg-amber-500/10 transition-colors">
                        <span className="w-16 h-16 rounded-xl bg-gray-100 dark:bg-white/5 overflow-hidden shrink-0"><img src={a.cover} alt="" loading="lazy" onError={hide} className="w-full h-full object-cover" /></span>
                        <span className="min-w-0">
                          <span className="block text-sm font-bold line-clamp-2">{title(a)}</span>
                          <span className="block text-xs opacity-60 mt-1">{a.readTime} {t.min}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          )}

          {/* ─── results ─── */}
          {data && q && res && (
            <div>
              {res.total > 0 && (
                <div className="flex gap-2 px-4 sm:px-6 pt-3 overflow-x-auto" role="tablist">
                  {tabs.map(([id, label, count]) => (
                    <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
                      className={`px-3.5 py-1.5 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${tab === id ? "bg-amber-500 text-black" : "bg-black/5 dark:bg-white/10 hover:bg-amber-500/20"}`}>
                      {label} <span className="opacity-60 text-xs">{count}</span>
                    </button>
                  ))}
                </div>
              )}

              {res.total === 0 ? (
                <div className="p-10 text-center">
                  <p className="text-4xl mb-3">🔎</p>
                  <p className="font-bold">{t.none}</p>
                  <p className="text-sm opacity-60 mt-1">{t.noneHint}</p>
                </div>
              ) : (
                <>
                  {res.partial && <p className="px-6 pt-3 text-xs text-amber-600 dark:text-amber-400">{t.partial}</p>}
                  {tab === "all" && res.pages.length > 0 && (
                    <div className="px-4 sm:px-6 pt-3 flex flex-wrap gap-2">
                      {res.pages.slice(0, 4).map((p) => (
                        <Link key={p.path} to={p.path} onClick={() => { remember(query); onClose(); }} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-amber-500/40 text-xs hover:bg-amber-500/10">
                          <FaLink size={10} className="text-amber-500" /> {p.raw[lang]}
                        </Link>
                      ))}
                    </div>
                  )}
                  <ul id="s-list" role="listbox" className="py-2">
                    {(tab === "all" || tab === "products") && res.products.length > 0 && (
                      <>
                        <li role="presentation" className="px-6 pt-3 pb-1 text-xs font-bold opacity-60">{t.products}</li>
                        {res.products.slice(0, tab === "all" ? 5 : 12).map(renderRow)}
                      </>
                    )}
                    {(tab === "all" || tab === "articles") && res.articles.length > 0 && (
                      <>
                        <li role="presentation" className="px-6 pt-3 pb-1 text-xs font-bold opacity-60">{t.articles}</li>
                        {res.articles.slice(0, tab === "all" ? 5 : 12).map(renderRow)}
                      </>
                    )}
                    {tab === "pages" && res.pages.map(renderRow)}
                  </ul>
                  {tab === "all" && res.total > 10 && (
                    <div className="px-6 pb-4">
                      <button type="button" onClick={() => go(`/search?q=${encodeURIComponent(q)}`)} className="text-sm font-bold text-amber-600 dark:text-amber-400 hover:underline">
                        {t.seeAll} ({res.total}) →
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        <div className="hidden sm:flex items-center justify-between px-6 py-2 text-[11px] opacity-60 border-t border-black/5 dark:border-white/10">
          <span>{t.keys}</span><span>Ctrl / ⌘ + K</span>
        </div>
      </motion.div>
    </motion.div>
  );
}
