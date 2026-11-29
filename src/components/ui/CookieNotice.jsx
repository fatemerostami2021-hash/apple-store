import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

const KEY = "cookie_notice_v1";

/**
 * This site sets no advertising or tracking cookies. It only stores essentials in the browser
 * (cart, language, theme). The notice says so and remembers that it was read.
 * If analytics is added later, turn this into a real accept/decline consent.
 */
export default function CookieNotice() {
  const { i18n } = useTranslation();
  const fa = i18n.language === "fa";
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      setShow(!localStorage.getItem(KEY));
    } catch {
      setShow(false);
    }
  }, []);

  if (!show) return null;
  const close = () => {
    try { localStorage.setItem(KEY, new Date().toISOString()); } catch { /* ignore */ }
    setShow(false);
  };

  return (
    <aside
      role="region"
      aria-label={fa ? "اطلاعیه کوکی" : "Cookie notice"}
      dir={fa ? "rtl" : "ltr"}
      className="fixed z-40 bottom-4 left-4 right-24 sm:right-auto sm:max-w-md rounded-2xl border border-amber-500/30 bg-white/95 dark:bg-[#15181e]/95 backdrop-blur-xl shadow-2xl p-4 text-gray-800 dark:text-gray-100"
    >
      <p className="text-sm leading-6">
        {fa
          ? "این سایت فقط از ذخیره‌سازی ضروری مرورگر (سبد خرید، زبان و تم) استفاده می‌کند و کوکی تبلیغاتی یا ردیابی ندارد."
          : "This site only uses essential browser storage (cart, language, theme). It has no advertising or tracking cookies."}{" "}
        <Link to="/privacy" className="text-amber-600 dark:text-amber-400 underline">{fa ? "حریم خصوصی" : "Privacy policy"}</Link>
      </p>
      <button type="button" onClick={close} className="mt-3 px-5 py-2 rounded-full bg-amber-500 text-black text-sm font-bold hover:opacity-90">
        {fa ? "متوجه شدم" : "Got it"}
      </button>
    </aside>
  );
}
