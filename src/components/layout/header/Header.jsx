// src/components/layout/header/Header.jsx
import { useState, useEffect, lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaApple,
  FaBars,
  FaTimes,
  FaSun,
  FaMoon,
  FaGlobe,
  FaShoppingBag,
  FaSearch,
  FaUser,
  FaArrowRight,
  FaUserCog,
  FaSignOutAlt,
} from "react-icons/fa";

import { useTheme } from "@/store/theme";
import CartIcon from "../../ui/CartIcon";
import DesktopNav from "./DesktopNav";
import MobileNav from "./MobileNav";
import { FEATURES } from "../../../config/features";
import TabletNav from "./TabletNav";
const loadSearch = () => import("../../search/SearchOverlay");
const SearchOverlay = lazy(loadSearch);
import { loadSiteData } from "../../../lib/siteData";
// warm up the search code + content when the user shows intent (hover / focus / touch)
const warmSearch = () => { loadSearch(); loadSiteData(); };

export default function Header() {
  const { theme, toggleTheme } = useTheme();
  const { t, i18n } = useTranslation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [showDesigner, setShowDesigner] = useState(false);

  const isFa = i18n.language === "fa";
  const gold = "#d4af37";
  const isRtl = i18n.language === "fa";

  // ✅ بررسی وضعیت لاگین و ادمین
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  // ✅ بررسی توکن در localStorage
  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    setIsAdmin(!!token);
    
    // همچنین می‌تونی لاگین کاربر معمولی رو هم چک کنی
    const userToken = localStorage.getItem('userToken');
    setIsLoggedIn(!!userToken || !!token);
  }, []);

  const changeLang = () => {
    const next = isFa ? "en" : "fa";
    i18n.changeLanguage(next);
    try { localStorage.setItem("lang", next); } catch { /* ignore */ }
    document.documentElement.dir = next === "fa" ? "rtl" : "ltr";
  };

  // ✅ خروج از ادمین
  const handleAdminLogout = () => {
    localStorage.removeItem('adminToken');
    setIsAdmin(false);
    window.location.href = '/';
  };

  // Ctrl/⌘ + K or "/" opens search
  useEffect(() => {
    const onKey = (e) => {
      const typing = /input|textarea|select/i.test(e.target?.tagName || "") || e.target?.isContentEditable;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setSearchOpen(true); }
      else if (e.key === "/" && !typing) { e.preventDefault(); setSearchOpen(true); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <header
        className={`w-full sticky top-0 z-50 transition-all duration-300 backdrop-blur-xl ${
          theme === "dark"
            ? "bg-black/95 text-white shadow-[0_0_25px_rgba(212,175,55,0.4)]"
            : "bg-white/95 text-black shadow"
        }`}
      >
        <div className="w-full flex items-center justify-between px-8 py-4">
          
          {/* ===== LOGO ===== */}
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowDesigner(!showDesigner)}
                className="flex items-center gap-2 group transition-all"
                type="button"
              >
                <FaApple
                  size={30}
                  style={{ color: theme === "dark" ? gold : "#222" }}
                  className="group-hover:rotate-12 transition-transform"
                />
                {showDesigner && (
                  <span className="text-xs font-bold animate-fade-in text-yellow-500 whitespace-nowrap">
                    {t("header.designer")}
                  </span>
                )}
              </button>

              <Link to="/" className="hidden md:block">
                <span className={`text-lg font-bold tracking-tighter ${isFa ? "" : "uppercase"}`}>
                  {t("header.store")}
                </span>
              </Link>
            </div>
          </div>

          {/* ===== NAV ===== */}
          <div className="flex-1 flex justify-center relative z-50">
            <DesktopNav />
            <TabletNav />
          </div>

          {/* ===== RIGHT ICONS ===== */}
          <div className="flex items-center gap-5 font-bold">
            <button
              onClick={() => setSearchOpen(true)}
              onMouseEnter={warmSearch}
              onFocus={warmSearch}
              onTouchStart={warmSearch}
              aria-label={isFa ? "جستجو" : "Search"}
              className="hover:text-yellow-500 transition"
              type="button"
            >
              <FaSearch size={22} />
            </button>

            <CartIcon />

            <button
              onClick={changeLang}
              className="relative flex items-center group"
              type="button"
            >
              <FaGlobe size={22} style={{ color: theme === "dark" ? gold : "#333" }} />
              <span className="absolute -bottom-5 text-[10px] opacity-0 group-hover:opacity-100 transition">
                {isFa ? "EN" : "FA"}
              </span>
            </button>

            <button
              onClick={toggleTheme}
              className="hover:text-yellow-500 transition"
              type="button"
            >
              {theme === "dark" ? <FaSun size={22} /> : <FaMoon size={22} />}
            </button>

            {/* ===== دکمه‌های کاربر ===== */}
            {FEATURES.accounts && (<div className="hidden md:flex items-center gap-3 text-sm">
              {isLoggedIn ? (
                <>
                  {/* ✅ اگر ادمین لاگین کرده، دکمه پنل مدیریت نشون بده */}
                  {isAdmin && (
                    <Link 
                      to="/admin/dashboard" 
                      className="flex items-center gap-2 px-3 py-1.5 bg-yellow-500/20 rounded-lg hover:bg-yellow-500/30 transition text-yellow-600 dark:text-yellow-400"
                    >
                      <FaUserCog size={14} />
                      <span className="text-xs font-bold">{isRtl ? "پنل مدیریت" : "Admin Panel"}</span>
                    </Link>
                  )}
                  
                  <button
                    onClick={handleAdminLogout}
                    className="flex items-center gap-2 hover:text-red-500 transition text-gray-600 dark:text-gray-300"
                  >
                    <FaSignOutAlt size={14} />
                    <span>{isRtl ? "خروج" : "Logout"}</span>
                  </button>
                </>
              ) : (
                <Link to="/login" className="flex items-center gap-2 hover:text-yellow-500 transition">
                  <FaUser size={16} />
                  <span>{t("header.login")}</span>
                </Link>
              )}
            </div>)}

            {/* ===== Mobile Menu Button ===== */}
            <button
              className="md:hidden text-3xl"
              onClick={() => setMobileOpen(!mobileOpen)}
              type="button"
            >
              {mobileOpen ? <FaTimes /> : <FaBars />}
            </button>
          </div>
        </div>
      </header>

      {/* ===== SEARCH (mega menu) ===== */}
      <Suspense fallback={null}>
        {searchOpen && <SearchOverlay onClose={() => setSearchOpen(false)} />}
      </Suspense>

      {mobileOpen && <MobileNav close={() => setMobileOpen(false)} />}
    </>
  );
}
