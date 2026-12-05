// Cookie / storage notice: bottom sheet on phones, floating card on desktop.
// This site sets NO advertising or tracking cookies, so the details list says exactly what is stored.
// The answer is saved in "cookie_notice_v1" as {choice, at}. If analytics is added later, only the
// "all" choice should switch it on.
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Cookie, ChevronDown, ShieldCheck } from "lucide-react";

const KEY = "cookie_notice_v1";

const T = {
  fa: {
    title: "حریم خصوصی شما برای ما مهم است",
    text: "این سایت فقط از ذخیره‌سازی ضروری مرورگر استفاده می‌کند و هیچ کوکی تبلیغاتی یا ردیابی ندارد.",
    all: "قبول همه", essential: "فقط ضروری", details: "جزئیات", privacy: "حریم خصوصی",
    d1: "همیشه فعال (ضروری)", d1t: "سبد خرید، زبان، تم (روشن/تاریک) و همین انتخاب شما.",
    d2: "تبلیغات و ردیابی", d2t: "استفاده نمی‌شود.",
  },
  en: {
    title: "Your privacy matters to us",
    text: "This site only uses essential browser storage and has no advertising or tracking cookies.",
    all: "Accept all", essential: "Essential only", details: "Details", privacy: "Privacy policy",
    d1: "Always on (essential)", d1t: "Cart, language, theme (light/dark) and this choice.",
    d2: "Advertising and tracking", d2t: "Not used.",
  },
};

export default function CookieNotice() {
  const { i18n } = useTranslation();
  const lang = i18n.language === "fa" ? "fa" : "en";
  const t = T[lang];
  const [show, setShow] = useState(false);
  const [open, setOpen] = useState(false);
  const firstBtn = useRef(null);

  useEffect(() => {
    try {
      setShow(!localStorage.getItem(KEY));
    } catch {
      setShow(false);
    }
  }, []);

  if (!show) return null;

  const choose = (choice) => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ choice, at: new Date().toISOString() }));
    } catch {
      /* ignore */
    }
    setShow(false);
  };

  const btn =
    "flex-1 rounded-xl px-4 py-3.5 text-[15px] font-black leading-none transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8a6d12]";

  return (
    <aside
      role="region"
      aria-label={lang === "fa" ? "اطلاعیه کوکی" : "Cookie notice"}
      dir={lang === "fa" ? "rtl" : "ltr"}
      className="fixed inset-x-0 bottom-0 z-[90] rounded-t-3xl border border-black/10 bg-white/98 p-5 text-neutral-900 shadow-[0_-12px_40px_rgba(0,0,0,0.25)] backdrop-blur-xl dark:border-white/10 dark:bg-[#15171c]/98 dark:text-white sm:inset-x-auto sm:bottom-5 sm:start-5 sm:w-[430px] sm:rounded-3xl"
      style={{ paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))" }}
    >
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#D4AF37]/20 text-[#7a5f0f] dark:text-[#D4AF37]">
          <Cookie size={22} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-lg font-black leading-snug">{t.title}</h2>
          <p className="mt-1 text-[15px] leading-relaxed text-neutral-700 dark:text-neutral-300">
            {t.text}{" "}
            <Link to="/privacy" className="font-bold text-[#7a5f0f] underline dark:text-[#D4AF37]">
              {t.privacy}
            </Link>
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="mt-3 flex items-center gap-1.5 text-sm font-bold text-neutral-700 dark:text-neutral-300"
      >
        {t.details}
        <ChevronDown size={16} className={`transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>

      {open && (
        <ul className="mt-2 grid gap-2.5 rounded-2xl bg-neutral-100 p-3 text-sm dark:bg-white/5">
          <li className="flex gap-2">
            <ShieldCheck size={16} className="mt-0.5 shrink-0 text-emerald-600" aria-hidden="true" />
            <span>
              <strong className="font-black">{t.d1}</strong>
              <span className="block text-neutral-700 dark:text-neutral-300">{t.d1t}</span>
            </span>
          </li>
          <li className="flex gap-2">
            <ShieldCheck size={16} className="mt-0.5 shrink-0 text-neutral-500" aria-hidden="true" />
            <span>
              <strong className="font-black">{t.d2}</strong>
              <span className="block text-neutral-700 dark:text-neutral-300">{t.d2t}</span>
            </span>
          </li>
        </ul>
      )}

      <div className="mt-4 flex gap-3">
        <button
          ref={firstBtn}
          type="button"
          onClick={() => choose("essential")}
          className={`${btn} border-2 border-neutral-300 text-neutral-900 hover:border-neutral-900 dark:border-white/25 dark:text-white dark:hover:border-white`}
        >
          {t.essential}
        </button>
        <button type="button" onClick={() => choose("all")} className={`${btn} bg-[#D4AF37] text-black hover:brightness-105`}>
          {t.all}
        </button>
      </div>
    </aside>
  );
}
