// src/components/ui/InstallPrompt.jsx
// "Install the app" popup for phones (iPhone + Samsung / Android).
// - Android / Samsung Internet / Chrome: real one-tap install via the browser's install event.
// - iPhone / iPad (Safari): the browser has no install button, so we show the 3 steps.
// Shown once the cookie notice is answered, after a short delay; "Not now" hides it for 7 days.
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Download, Share, SquarePlus, X, Zap, Smartphone, Maximize } from "lucide-react";

const KEY = "pwa_install_dismissed_v1";
const COOKIE_KEY = "cookie_notice_v1";
const DAYS = 7;

const isStandalone = () =>
  window.matchMedia?.("(display-mode: standalone)").matches || window.navigator.standalone === true;

const recentlyDismissed = () => {
  try {
    const t = Number(localStorage.getItem(KEY));
    return t && Date.now() - t < DAYS * 86400000;
  } catch {
    return false;
  }
};

const T = {
  fa: {
    title: "اپلیکیشن Apple Store را نصب کنید",
    sub: "مخصوص آیفون و سامسونگ؛ مثل یک برنامه‌ی واقعی از صفحه‌ی اصلی گوشی‌تان باز می‌شود.",
    f1: "باز شدن سریع", f2: "آیکون روی صفحه‌ی اصلی", f3: "تمام‌صفحه، بدون نوار مرورگر",
    install: "نصب برنامه", later: "الان نه",
    iosTitle: "برای نصب در آیفون:",
    s1: "روی دکمه‌ی اشتراک‌گذاری بزنید", s2: "گزینه‌ی «Add to Home Screen» را انتخاب کنید", s3: "روی «Add» بزنید",
    close: "بستن", iphone: "آیفون", samsung: "سامسونگ",
  },
  en: {
    title: "Install the Apple Store app",
    sub: "Made for iPhone and Samsung: opens from your home screen like a real app.",
    f1: "Opens instantly", f2: "Home-screen icon", f3: "Full screen, no browser bar",
    install: "Install app", later: "Not now",
    iosTitle: "To install on iPhone:",
    s1: "Tap the Share button", s2: "Choose “Add to Home Screen”", s3: "Tap “Add”",
    close: "Close", iphone: "iPhone", samsung: "Samsung",
  },
};

export default function InstallPrompt() {
  const { i18n } = useTranslation();
  const lang = i18n.language === "fa" ? "fa" : "en";
  const t = T[lang];
  const deferred = useRef(null);
  const [canInstall, setCanInstall] = useState(false);
  const [ios, setIos] = useState(false);
  const [open, setOpen] = useState(false);
  const btnRef = useRef(null);

  // capture the browser's install event + detect iPhone/iPad
  useEffect(() => {
    if (isStandalone() || recentlyDismissed()) return;
    const ua = navigator.userAgent || "";
    const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    setIos(isIOS);

    const onPrompt = (e) => {
      e.preventDefault();
      deferred.current = e;
      setCanInstall(true);
    };
    const onInstalled = () => {
      setOpen(false);
      setCanInstall(false);
    };
    if (window.__installPrompt) {
      deferred.current = window.__installPrompt; // event arrived before this component loaded
      setCanInstall(true);
    }
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  // open a few seconds after the cookie notice has been answered
  useEffect(() => {
    if (open || (!canInstall && !ios) || isStandalone() || recentlyDismissed()) return;
    let timer;
    const tryOpen = () => {
      let answered = true;
      try {
        answered = !!localStorage.getItem(COOKIE_KEY);
      } catch {
        /* ignore */
      }
      if (answered) {
        clearInterval(poll);
        timer = setTimeout(() => setOpen(true), 4000);
      }
    };
    const poll = setInterval(tryOpen, 1000);
    tryOpen();
    return () => {
      clearInterval(poll);
      clearTimeout(timer);
    };
  }, [canInstall, ios, open]);

  useEffect(() => {
    if (!open) return;
    btnRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && dismiss();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const dismiss = () => {
    try {
      localStorage.setItem(KEY, String(Date.now()));
    } catch {
      /* ignore */
    }
    setOpen(false);
  };

  const install = async () => {
    const e = deferred.current;
    if (!e) return dismiss();
    e.prompt();
    try {
      await e.userChoice;
    } catch {
      /* ignore */
    }
    deferred.current = null;
    setCanInstall(false);
    setOpen(false);
  };

  if (!open) return null;

  const showIosSteps = ios && !canInstall;

  return (
    <div
      className="fixed inset-0 z-[95] flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center"
      onClick={dismiss}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pwa-title"
        dir={lang === "fa" ? "rtl" : "ltr"}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md overflow-hidden rounded-t-3xl bg-white text-neutral-900 shadow-2xl dark:bg-[#121214] dark:text-white sm:rounded-3xl"
      >
        <button
          type="button"
          onClick={dismiss}
          aria-label={t.close}
          className="absolute end-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur hover:bg-black/60"
        >
          <X size={18} />
        </button>

        {/* devices */}
        <div className="relative flex h-44 items-end justify-center gap-4 overflow-hidden bg-gradient-to-b from-[#1b1608] via-[#0e0e10] to-[#0e0e10] px-6 pt-6">
          <div aria-hidden="true" className="absolute left-1/2 top-4 h-32 w-56 -translate-x-1/2 rounded-full bg-[#D4AF37]/30 blur-3xl" />
          <div className="relative flex w-1/2 flex-col items-center">
            <img src="/images/pwa/iphone.webp" alt="" width="260" height="96" decoding="async" className="h-24 w-full object-contain" />
            <span className="mb-3 mt-1 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white">{t.iphone}</span>
          </div>
          <div className="relative flex w-1/2 flex-col items-center">
            <img src="/images/pwa/samsung.webp" alt="" width="90" height="110" decoding="async" className="h-24 w-full object-contain" />
            <span className="mb-3 mt-1 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white">{t.samsung}</span>
          </div>
        </div>

        <div className="p-6">
          <h2 id="pwa-title" className="text-2xl font-black leading-snug">{t.title}</h2>
          <p className="mt-2 text-base leading-relaxed text-neutral-600 dark:text-neutral-300">{t.sub}</p>

          <ul className="mt-4 grid gap-2.5 text-[15px] font-semibold">
            {[[Zap, t.f1], [Smartphone, t.f2], [Maximize, t.f3]].map(([Icon, label]) => (
              <li key={label} className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#D4AF37]/20 text-[#8a6d12] dark:text-[#D4AF37]">
                  <Icon size={16} aria-hidden="true" />
                </span>
                {label}
              </li>
            ))}
          </ul>

          {showIosSteps ? (
            <div className="mt-5 rounded-2xl bg-neutral-100 p-4 dark:bg-white/5">
              <p className="mb-3 text-sm font-black">{t.iosTitle}</p>
              <ol className="grid gap-2.5 text-[15px] font-semibold">
                {[[Share, t.s1], [SquarePlus, t.s2], [Download, t.s3]].map(([Icon, label], i) => (
                  <li key={label} className="flex items-center gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-black text-xs font-black text-white dark:bg-[#D4AF37] dark:text-black">
                      {i + 1}
                    </span>
                    <Icon size={18} className="shrink-0 text-[#0a84ff]" aria-hidden="true" />
                    <span>{label}</span>
                  </li>
                ))}
              </ol>
            </div>
          ) : (
            <button
              ref={btnRef}
              type="button"
              onClick={install}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#D4AF37] py-3.5 text-base font-black text-black transition hover:brightness-105"
            >
              <Download size={18} aria-hidden="true" />
              {t.install}
            </button>
          )}

          <button
            type="button"
            onClick={dismiss}
            ref={showIosSteps ? btnRef : undefined}
            className="mt-2 w-full rounded-xl py-3 text-base font-bold text-neutral-500 hover:text-neutral-900 dark:hover:text-white"
          >
            {t.later}
          </button>
        </div>
      </div>
    </div>
  );
}
