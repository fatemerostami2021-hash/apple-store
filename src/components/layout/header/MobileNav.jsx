import { FEATURES } from "../../../config/features";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { FaUser } from "react-icons/fa";
import { Sun, Moon } from "lucide-react";
import { Flag } from "../../ui/LanguageSwitcher";

import { navigationConfig } from "@/config/navigation/navigation.config";
import { getMobileNavigation } from "@/config/navigation/navigation.helpers";

import {
  Smartphone,
  Tablet,
  Laptop,
  Watch,
  Headphones,
  Cable,
  BatteryCharging,
  Shield,
  Speaker,
  Home,
  Info,
  Newspaper,
} from "lucide-react";

const iconMap = {
  home: Home,
  articles: Newspaper,
  about: Info,

  iphone: Smartphone,
  ipad: Tablet,
  macbook: Laptop,
  watch: Watch,
  airpods: Headphones,

  "a-series": Smartphone,
  "s-series": Smartphone,
  "z-series": Smartphone,
  "m-series": Smartphone,
  "note-series": Smartphone,

  tablets: Tablet,
  laptops: Laptop,

  cases: Shield,
  chargers: BatteryCharging,
  protection: Shield,
  cables: Cable,
  audio: Speaker,

  default: Smartphone,
};

export default function MobileNav({ close, isFa, isDark, onLang, onTheme }) {
  const { t } = useTranslation();
  const items = getMobileNavigation(navigationConfig);

  // ✅ بررسی وضعیت لاگین
  const isLoggedIn = !!localStorage.getItem('userToken') || !!localStorage.getItem('adminToken');

  return (
    <nav
      className="
        md:hidden
        px-5 py-5 pb-24
        flex flex-col gap-5
        bg-white dark:bg-zinc-900
        border-t border-gray-200 dark:border-zinc-800
        animate-[fadeInUp_0.25s_ease]
      "
    >
      {/* Language + theme live here on phones to keep the top bar clean */}
      {onLang && (
        <div className="flex gap-3">
          {["fa", "en"].map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => onLang(l)}
              aria-pressed={(isFa ? "fa" : "en") === l}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl border py-3 text-base font-bold text-gray-900 dark:text-white ${
                (isFa ? "fa" : "en") === l ? "border-[#d4af37] bg-[#d4af37]/15" : "border-gray-300 dark:border-zinc-700"
              }`}
            >
              <span className="block h-5 w-5 overflow-hidden rounded-full ring-1 ring-black/10">
                <Flag lang={l} className="h-full w-full" />
              </span>
              {l === "fa" ? "فارسی" : "English"}
            </button>
          ))}
          <button
            type="button"
            onClick={onTheme}
            className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-gray-300 dark:border-zinc-700 py-3 text-base font-bold text-gray-900 dark:text-white"
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
            <span>{isDark ? (isFa ? "روشن" : "Light") : (isFa ? "تاریک" : "Dark")}</span>
          </button>
        </div>
      )}

      {items.map((item) => {
        const Icon = iconMap[item.id] || iconMap.default;

        return (
          <div
            key={item.id}
            className="border-b border-gray-200 dark:border-zinc-800 pb-4 last:border-none"
          >
            {item.type === "link" && (
              <Link
                to={item.path}
                onClick={close}
                className="
                  flex items-center gap-3
                  py-1
                  text-[16px]
                  text-gray-900 dark:text-white
                  font-semibold
                  hover:text-yellow-500
                  transition-all
                "
              >
                <Icon
                  size={22}
                  className="text-gray-600 dark:text-gray-300"
                />
                <span>{t(item.labelKey)}</span>
              </Link>
            )}

            {item.type === "mega" && (
              <details className="group">
                <summary
                  className="
                    list-none
                    flex items-center justify-between
                    cursor-pointer
                    py-1
                    text-[16px]
                    font-semibold
                    text-gray-900 dark:text-white
                  "
                >
                  <div className="flex items-center gap-3">
                    <Icon size={22} className="text-gray-600 dark:text-gray-300" />
                    <span>{t(item.labelKey)}</span>
                  </div>

                  <span
                    className="
                      inline-flex items-center justify-center
                      w-6 h-6 rounded-full
                      text-[12px]
                      border border-gray-300 dark:border-zinc-600
                      text-gray-600 dark:text-gray-300
                      transition-transform duration-300
                      group-open:rotate-180
                    "
                  >
                    ▾
                  </span>
                </summary>

                <div
                  className="
                    mt-3 ps-8
                    border-s border-gray-300 dark:border-zinc-700
                    flex flex-col gap-2
                    animate-[fadeInUp_0.25s_ease]
                  "
                >
                  {item.children?.map((child) => {
                    const ChildIcon = iconMap[child.id] || iconMap.default;

                    return (
                      <Link
                        key={child.id}
                        to={child.path}
                        onClick={close}
                        className="
                          flex items-center gap-3
                          py-1
                          text-[15px]
                          text-gray-700 dark:text-gray-300
                          hover:text-yellow-500
                          transition-all
                        "
                      >
                        <ChildIcon size={18} />
                        <span>{t(child.labelKey)}</span>
                      </Link>
                    );
                  })}
                </div>
              </details>
            )}
          </div>
        );
      })}

      {/* ✅ دکمه ورود / خروج در موبایل */}
      {FEATURES.accounts && (
      <div className="pt-2 border-t border-gray-200 dark:border-zinc-800">
        {isLoggedIn ? (
          <button
            onClick={() => {
              localStorage.removeItem('userToken');
              localStorage.removeItem('adminToken');
              close();
              window.location.href = '/';
            }}
            className="
              flex items-center justify-center gap-2
              w-full py-3
              bg-red-500/10 text-red-500
              border border-red-500/30
              rounded-xl font-bold
              hover:bg-red-500 hover:text-white
              transition-all
            "
          >
            <FaUser size={16} />
            <span>{t("header.logout") || "خروج"}</span>
          </button>
        ) : (
          <Link
            to="/login"
            onClick={close}
            className="
              flex items-center justify-center gap-2
              w-full py-3
              bg-amber-500 text-black
              rounded-xl font-bold
              hover:bg-amber-400
              transition-all
            "
          >
            <FaUser size={16} />
            <span>{t("header.login")}</span>
          </Link>
        )}
      </div>)}
    </nav>
  );
}