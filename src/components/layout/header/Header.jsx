// src/components/layout/header/Header.jsx
// Clean, minimal header: logo | nav | search + language + theme + cart.
// On phones only the logo, search, cart and menu button stay visible;
// language and theme live inside the menu so the bar never feels crowded.
import { useState, useEffect, useRef, useMemo } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import { FaApple } from "react-icons/fa";
import { Search, Sun, Moon, Menu, X, ArrowRight } from "lucide-react";

import { useTheme } from "@/store/theme";
import CartIcon from "../../ui/CartIcon";
import DesktopNav from "./DesktopNav";
import MobileNav from "./MobileNav";
import TabletNav from "./TabletNav";
import { articlesData } from "../../../data/articlesData";
import { useProducts } from "../../../hooks/useProducts";
import { getProductName } from "../../../utils/helpers";

const GOLD = "#d4af37";

const iconBtn =
  "flex items-center justify-center w-10 h-10 rounded-full transition-colors " +
  "text-neutral-900 hover:bg-black/5 " +
  "dark:text-neutral-200 dark:hover:bg-white/10 dark:hover:text-white " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4af37]";

export default function Header() {
  const { theme, toggleTheme } = useTheme();
  const { t, i18n } = useTranslation();
  const { products } = useProducts();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [term, setTerm] = useState("");
  const inputRef = useRef(null);

  const isFa = i18n.language === "fa";
  const lang = isFa ? "fa" : "en";
  const isDark = theme === "dark";

  const changeLang = () => {
    const next = isFa ? "en" : "fa";
    i18n.changeLanguage(next);
    try {
      localStorage.setItem("lang", next);
    } catch {
      /* ignore */
    }
    document.documentElement.dir = next === "fa" ? "rtl" : "ltr";
  };

  const closeSearch = () => {
    setSearchOpen(false);
    setTerm("");
  };

  // Search products + articles (all data is bundled, so it is instant).
  const results = useMemo(() => {
    const q = term.trim().toLowerCase();
    if (!q) return { products: [], articles: [] };
    const hit = (...vals) => vals.some((v) => String(v || "").toLowerCase().includes(q));
    const prod = (products || [])
      .filter((p) => hit(p.name?.en, p.name?.fa, p.brand, p.category, p.slug))
      .slice(0, 5);
    const arts = articlesData
      .filter((a) => hit(a.title?.[lang], a.excerpt?.[lang], a.brand))
      .slice(0, 4);
    return { products: prod, articles: arts };
  }, [term, products, lang]);

  const total = results.products.length + results.articles.length;

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setSearchOpen(false);
        setTerm("");
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (searchOpen) setTimeout(() => inputRef.current?.focus(), 80);
  }, [searchOpen]);

  // Lock page scroll while the phone menu is open.
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const panel = isDark ? "bg-[#14161b] border-white/10" : "bg-white border-neutral-200";

  return (
    <>
      <header
        className={`sticky top-0 z-50 w-full backdrop-blur-xl border-b transition-colors duration-300 ${
          isDark ? "bg-black/85 text-white border-white/10" : "bg-white/90 text-neutral-900 border-black/10"
        }`}
      >
        <div className="mx-auto flex h-16 md:h-[72px] w-full max-w-[1500px] items-center justify-between gap-4 px-4 md:px-8">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0" aria-label={t("header.store")}>
            <FaApple className="shrink-0 w-[22px] h-[22px] md:w-6 md:h-6" style={{ color: isDark ? GOLD : "#1d1d1f" }} />
            <span className={`whitespace-nowrap text-[15px] md:text-lg font-bold leading-none ${isFa ? "" : "uppercase tracking-wide"}`}>
              {t("header.store")}
            </span>
          </Link>

          {/* Navigation (desktop) */}
          <div className="hidden lg:flex flex-1 justify-center">
            <DesktopNav />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => setSearchOpen(true)} className={iconBtn} aria-label={t("header.search")}>
              <Search size={22} strokeWidth={2.4} />
            </button>

            <div className="hidden md:flex items-center gap-1">
              <button
                type="button"
                onClick={changeLang}
                className="h-10 min-w-10 px-3 rounded-full text-sm font-bold transition-colors border border-black/10 dark:border-white/15 hover:border-[#d4af37] hover:text-[#d4af37]"
                aria-label="Language"
              >
                {isFa ? "EN" : "فا"}
              </button>
              <button type="button" onClick={toggleTheme} className={iconBtn} aria-label="Theme">
                {isDark ? <Sun size={21} strokeWidth={2.2} /> : <Moon size={21} strokeWidth={2.2} />}
              </button>
            </div>

            <CartIcon />

            {/* Tablet menu button (md to lg) */}
            <TabletNav />

            {/* Phone menu button */}
            <button
              type="button"
              className={`${iconBtn} md:hidden`}
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={26} strokeWidth={2.4} /> : <Menu size={26} strokeWidth={2.4} />}
            </button>
          </div>
        </div>
      </header>

      {/* Phone menu */}
      {mobileOpen && (
        <div
          className={`md:hidden fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto ${
            isDark ? "bg-zinc-900" : "bg-white"
          }`}
        >
          <MobileNav
            close={() => setMobileOpen(false)}
            isFa={isFa}
            isDark={isDark}
            onLang={changeLang}
            onTheme={toggleTheme}
          />
        </div>
      )}

      {/* Search */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm"
            onClick={closeSearch}
          >
            <motion.div
              initial={{ y: -24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -24, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="mx-auto mt-20 w-full max-w-2xl px-4"
              onClick={(e) => e.stopPropagation()}
              dir={isFa ? "rtl" : "ltr"}
            >
              <div className={`overflow-hidden rounded-2xl border shadow-2xl ${panel}`}>
                <div className="flex items-center gap-3 border-b border-black/10 px-4 py-3 dark:border-white/10">
                  <Search size={20} className="text-neutral-400 shrink-0" />
                  <input
                    ref={inputRef}
                    value={term}
                    onChange={(e) => setTerm(e.target.value)}
                    placeholder={isFa ? "جستجوی محصولات و مقالات..." : "Search products and articles..."}
                    className="w-full bg-transparent py-2 text-base outline-none text-neutral-900 placeholder-neutral-400 dark:text-white"
                  />
                  <button type="button" onClick={closeSearch} className="text-neutral-400 hover:text-red-500" aria-label="Close">
                    <X size={20} />
                  </button>
                </div>

                <div className="max-h-[60vh] overflow-y-auto">
                  {!term.trim() ? (
                    <div className="p-6 text-center">
                      <p className="text-neutral-500 dark:text-neutral-400">
                        {isFa ? "یک نام یا برند را تایپ کنید" : "Type a product name or brand"}
                      </p>
                      <div className="mt-4 flex flex-wrap justify-center gap-2">
                        {["iPhone", "Samsung", "Watch", "AirPods", "Galaxy"].map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => setTerm(tag)}
                            className="rounded-full bg-neutral-100 px-3 py-1.5 text-sm hover:bg-[#d4af37] hover:text-black transition-colors dark:bg-white/10 dark:text-white"
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : total === 0 ? (
                    <p className="p-8 text-center text-neutral-500 dark:text-neutral-400">
                      {isFa ? "نتیجه‌ای پیدا نشد" : "No results found"}
                    </p>
                  ) : (
                    <>
                      {results.products.map((p) => (
                        <Link
                          key={p._id || p.slug}
                          to={`/product/${p.slug}`}
                          onClick={closeSearch}
                          className="group flex items-center gap-4 border-b border-black/5 p-3 hover:bg-black/[0.03] dark:border-white/5 dark:hover:bg-white/5"
                        >
                          <img src={p.thumbnail} alt="" loading="lazy" className="h-12 w-12 rounded-lg object-contain bg-neutral-100 dark:bg-white/5" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-semibold text-neutral-900 dark:text-white">{getProductName(p, lang)}</p>
                            <p className="text-sm text-neutral-500 dark:text-neutral-400">{p.brand}</p>
                          </div>
                          <ArrowRight size={16} className={`text-neutral-400 group-hover:text-[#d4af37] ${isFa ? "rotate-180" : ""}`} />
                        </Link>
                      ))}
                      {results.articles.map((a) => (
                        <Link
                          key={a.id || a.slug}
                          to={`/blog/${a.slug}`}
                          onClick={closeSearch}
                          className="group flex items-center gap-4 border-b border-black/5 p-3 last:border-0 hover:bg-black/[0.03] dark:border-white/5 dark:hover:bg-white/5"
                        >
                          <img src={a.cover} alt="" loading="lazy" className="h-12 w-12 rounded-lg object-cover bg-neutral-100 dark:bg-white/5" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-semibold text-neutral-900 dark:text-white">{a.title?.[lang]}</p>
                            <p className="text-sm text-neutral-500 dark:text-neutral-400">{isFa ? "مقاله" : "Article"}</p>
                          </div>
                          <ArrowRight size={16} className={`text-neutral-400 group-hover:text-[#d4af37] ${isFa ? "rotate-180" : ""}`} />
                        </Link>
                      ))}
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
