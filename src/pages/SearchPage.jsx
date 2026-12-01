import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { loadSiteData } from "../lib/siteData";
import { buildIndex, search, snippet } from "../lib/searchEngine";

export default function SearchPage() {
  const { i18n } = useTranslation();
  const lang = i18n.language === "fa" ? "fa" : "en";
  const fa = lang === "fa";
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get("q") || "");
  const [data, setData] = useState(null);
  useEffect(() => { loadSiteData().then(setData); }, []);
  useEffect(() => { setQ(params.get("q") || ""); }, [params]);
  useEffect(() => { document.title = `${fa ? "جستجو" : "Search"}${q ? `: ${q}` : ""} | Apple Store`; }, [q, fa]);

  const index = useMemo(() => (data ? buildIndex(data) : null), [data]);
  const res = useMemo(() => (index && q.trim() ? search(q, index, { limit: 40 }) : null), [index, q]);
  const nm = (o) => (o && typeof o === "object" ? o[lang] || o.en : o);
  const cur = fa ? "تومان" : "Toman";
  const h = "text-xl font-black mt-8 mb-3";

  return (
    <div dir={fa ? "rtl" : "ltr"} className="max-w-5xl mx-auto px-4 py-10 min-h-[70vh]">
      <form onSubmit={(e) => { e.preventDefault(); setParams(q.trim() ? { q: q.trim() } : {}); }} role="search">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={fa ? "جستجو…" : "Search…"} aria-label={fa ? "جستجو" : "Search"}
          className="w-full px-5 py-3 rounded-2xl bg-white dark:bg-[#15181e] border border-black/10 dark:border-white/10 outline-none focus:border-amber-500 text-lg" />
      </form>
      {!data && <p className="mt-8 opacity-60">{fa ? "در حال بارگذاری…" : "Loading…"}</p>}
      {res && res.total === 0 && <p className="mt-8 opacity-70">{fa ? "نتیجه‌ای پیدا نشد." : "No results found."}</p>}
      {res && res.total > 0 && (
        <>
          <p className="mt-4 text-sm opacity-60">{res.total} {fa ? "نتیجه" : "results"}{res.partial ? (fa ? " (نزدیک‌ترین‌ها)" : " (closest matches)") : ""}</p>
          {res.products.length > 0 && (<>
            <h2 className={h}>{fa ? "محصولات" : "Products"}</h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {res.products.map((d) => (
                <li key={d.id}><Link to={d.path} className="flex items-center gap-3 p-3 rounded-2xl bg-white dark:bg-[#15181e] border border-black/5 dark:border-white/10 hover:border-amber-500 transition-colors">
                  <img src={d.raw.thumbnail} alt="" loading="lazy" className="w-16 h-16 object-contain" />
                  <span><span className="block font-bold text-sm">{nm(d.raw.name)}</span><span className="block text-amber-600 dark:text-amber-400 text-sm font-semibold">{d.raw.price?.toLocaleString()} {cur}</span></span>
                </Link></li>
              ))}
            </ul></>)}
          {res.articles.length > 0 && (<>
            <h2 className={h}>{fa ? "مقالات" : "Articles"}</h2>
            <ul className="space-y-3">
              {res.articles.map((d) => (
                <li key={d.id}><Link to={d.path} className="flex gap-4 p-3 rounded-2xl bg-white dark:bg-[#15181e] border border-black/5 dark:border-white/10 hover:border-amber-500 transition-colors">
                  <img src={d.raw.cover} alt="" loading="lazy" className="w-24 h-20 rounded-xl object-cover shrink-0" />
                  <span className="min-w-0"><span className="block font-bold">{nm(d.raw.title)}</span><span className="block text-sm opacity-70 line-clamp-2">{snippet(d.raw, q, lang) || nm(d.raw.excerpt)}</span></span>
                </Link></li>
              ))}
            </ul></>)}
          {res.pages.length > 0 && (<>
            <h2 className={h}>{fa ? "صفحه‌ها" : "Pages"}</h2>
            <div className="flex flex-wrap gap-2">{res.pages.map((d) => <Link key={d.id} to={d.path} className="px-4 py-2 rounded-full border border-amber-500/40 hover:bg-amber-500/10 text-sm">{d.raw[lang]}</Link>)}</div></>)}
        </>
      )}
    </div>
  );
}
