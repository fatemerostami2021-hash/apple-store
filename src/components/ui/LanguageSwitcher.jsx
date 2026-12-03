// src/components/ui/LanguageSwitcher.jsx
// Language button with country flags (inline SVG, because Windows does not draw flag emoji).
// Shows the current flag; click opens a small menu: [flag] فارسی / [flag] English.
import { useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Check, ChevronDown } from "lucide-react";

export function FlagIR({ className = "" }) {
  return (
    <svg viewBox="0 0 30 20" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      <rect width="30" height="6.67" fill="#239f40" />
      <rect y="6.67" width="30" height="6.66" fill="#fff" />
      <rect y="13.33" width="30" height="6.67" fill="#da0000" />
      <circle cx="15" cy="10" r="2.3" fill="none" stroke="#da0000" strokeWidth="0.9" />
      <path d="M15 7.3v5.4" stroke="#da0000" strokeWidth="0.9" />
    </svg>
  );
}

export function FlagGB({ className = "" }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 60 30" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      <clipPath id={`s${id}`}><path d="M0,0 v30 h60 v-30 z" /></clipPath>
      <clipPath id={`t${id}`}><path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" /></clipPath>
      <g clipPath={`url(#s${id})`}>
        <path d="M0,0 v30 h60 v-30 z" fill="#012169" />
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
        <path d="M0,0 L60,30 M60,0 L0,30" clipPath={`url(#t${id})`} stroke="#C8102E" strokeWidth="4" />
        <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
        <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
      </g>
    </svg>
  );
}

export const Flag = ({ lang, className }) => (lang === "fa" ? <FlagIR className={className} /> : <FlagGB className={className} />);

export function setSiteLanguage(i18n, lang) {
  i18n.changeLanguage(lang);
  try {
    localStorage.setItem("lang", lang);
  } catch {
    /* ignore */
  }
  document.documentElement.dir = lang === "fa" ? "rtl" : "ltr";
  document.documentElement.lang = lang;
}

const OPTIONS = [
  { code: "fa", label: "فارسی", sub: "Persian" },
  { code: "en", label: "English", sub: "انگلیسی" },
];

export default function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const current = i18n.language === "fa" ? "fa" : "en";
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={current === "fa" ? "زبان: فارسی" : "Language: English"}
        className="flex h-10 items-center gap-1.5 rounded-full border border-black/10 px-2.5 transition-colors hover:border-[#d4af37] dark:border-white/15"
      >
        <span className="block h-[22px] w-[22px] overflow-hidden rounded-full ring-1 ring-black/10">
          <Flag lang={current} className="h-full w-full" />
        </span>
        <ChevronDown size={15} className={`transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute end-0 top-full z-[70] mt-2 w-48 overflow-hidden rounded-xl border border-black/10 bg-white p-1 text-neutral-900 shadow-2xl dark:border-white/10 dark:bg-[#14161b] dark:text-white"
        >
          {OPTIONS.map((o) => (
            <li key={o.code} role="option" aria-selected={current === o.code}>
              <button
                type="button"
                onClick={() => {
                  setSiteLanguage(i18n, o.code);
                  setOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-start transition-colors hover:bg-black/5 dark:hover:bg-white/10 ${
                  current === o.code ? "font-bold" : ""
                }`}
              >
                <span className="block h-6 w-6 shrink-0 overflow-hidden rounded-full ring-1 ring-black/10">
                  <Flag lang={o.code} className="h-full w-full" />
                </span>
                <span className="flex-1 leading-tight">
                  <span className="block text-[15px]">{o.label}</span>
                  <span className="block text-xs opacity-60">{o.sub}</span>
                </span>
                {current === o.code && <Check size={16} className="text-[#d4af37]" aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
