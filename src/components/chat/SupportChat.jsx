import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { FaCommentDots, FaTimes, FaPaperPlane, FaWhatsapp, FaTelegram, FaInstagram, FaLinkedin, FaGithub, FaEnvelope, FaPhone } from "react-icons/fa";
import { respond, SUGGESTIONS } from "../../lib/siteAssistant";
import { WHATSAPP_NUMBER } from "../../config/features";

const CONTACT = {
  phone: "+98 917 789 2994",
  email: "rostamifatemeh.963@gmail.com",
  whatsapp: `https://wa.me/${WHATSAPP_NUMBER}`,
  telegram: "https://t.me/fitness_mindset",
  instagram: "https://www.instagram.com/fateme.rosttamii",
  linkedin: "https://www.linkedin.com/in/fatemeh-rostami",
  github: "https://github.com/rostamifatemeh963",
  bale: "https://ble.ir/00989177892994",
  rubika: "https://web.rubika.ir/",
};

const BaleIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
    <rect x="5" y="5" width="54" height="54" rx="16" fill="#1DA1F2" />
    <path d="M21 34C21 25.5 27.2 19 35.4 19C43.3 19 49 24.7 49 32.3C49 40.3 42.9 46 34.7 46H23" stroke="#fff" strokeWidth="6" strokeLinecap="round" fill="none" />
    <circle cx="33" cy="32" r="4" fill="#fff" />
  </svg>
);
const RubikaIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
    <path d="M4 8C4 5.8 5.8 4 8 4H35C49.4 4 61 15.6 61 30V34C61 48.4 49.4 60 35 60H8C5.8 60 4 58.2 4 56V8Z" fill="#12C7A3" />
    <path d="M20 32.5L29 41.5L46 23.5" stroke="#fff" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </svg>
);

const SOCIALS = [
  { name: "WhatsApp", url: CONTACT.whatsapp, icon: <FaWhatsapp size={16} />, hover: "hover:text-green-500" },
  { name: "Telegram", url: CONTACT.telegram, icon: <FaTelegram size={16} />, hover: "hover:text-blue-500" },
  { name: "Instagram", url: CONTACT.instagram, icon: <FaInstagram size={16} />, hover: "hover:text-pink-500" },
  { name: "Bale", url: CONTACT.bale, icon: <BaleIcon />, hover: "" },
  { name: "Rubika", url: CONTACT.rubika, icon: <RubikaIcon />, hover: "" },
  { name: "Email", url: `mailto:${CONTACT.email}`, icon: <FaEnvelope size={15} />, hover: "hover:text-red-500" },
  { name: "Phone", url: `tel:${CONTACT.phone.replace(/\s/g, "")}`, icon: <FaPhone size={14} />, hover: "hover:text-purple-500" },
  { name: "LinkedIn", url: CONTACT.linkedin, icon: <FaLinkedin size={16} />, hover: "hover:text-blue-700" },
  { name: "GitHub", url: CONTACT.github, icon: <FaGithub size={16} />, hover: "hover:text-gray-500" },
];

let dataPromise = null;
function loadSiteData() {
  dataPromise ??= Promise.all([
    fetch("/api/products?limit=200").then((r) => r.json()),
    fetch("/api/articles").then((r) => r.json()),
  ])
    .then(([p, a]) => ({ products: p.products || p || [], articles: Array.isArray(a) ? a : [] }))
    .catch(() => {
      dataPromise = null;
      return { products: [], articles: [] };
    });
  return dataPromise;
}

export default function SupportChat() {
  const { i18n } = useTranslation();
  const lang = i18n.language === "fa" ? "fa" : "en";
  const fa = lang === "fa";
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [busy, setBusy] = useState(false);
  const listRef = useRef(null);
  const inputRef = useRef(null);

  const t = fa
    ? { title: "دستیار آنلاین", sub: "پاسخ از محتوای سایت", ph: "سؤال خود را بنویسید…", send: "ارسال", open: "باز کردن چت پشتیبانی", close: "بستن", wa: "ادامه در واتساپ", hint: "این دستیار از محصولات و مقالات سایت جواب می‌دهد؛ هوش مصنوعی مولد نیست.", price: "تومان", social: "ارتباط با ما" }
    : { title: "Online assistant", sub: "Answers from the site's content", ph: "Type your question…", send: "Send", open: "Open support chat", close: "Close", wa: "Continue on WhatsApp", hint: "This assistant answers from the site's products and articles; it is not a generative AI.", price: "Toman", social: "Contact us" };

  // welcome message follows the language
  useEffect(() => {
    setMessages((m) => (m.length && m[0].role !== "welcome" ? m : [{ role: "welcome", text: fa ? "سلام! درباره‌ی محصولات اپل و سامسونگ، مقالات، سفارش یا تماس بپرسید." : "Hi! Ask about Apple and Samsung products, articles, ordering or contact details." }, ...m.slice(1)]));
  }, [fa]);

  useEffect(() => {
    if (open) {
      loadSiteData(); // warm up on first open
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [open]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const ask = useCallback(
    async (raw) => {
      const q = raw.trim().slice(0, 300);
      if (!q || busy) return;
      setInput("");
      setMessages((m) => [...m, { role: "user", text: q }]);
      setBusy(true);
      const data = await loadSiteData();
      const r = respond(q, data, lang, { phone: CONTACT.phone, email: CONTACT.email });
      setMessages((m) => [...m, { role: "bot", ...r, question: q }]);
      setBusy(false);
    },
    [busy, lang]
  );

  const waLink = (q) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(q || (fa ? "سلام، یک سؤال دارم." : "Hello, I have a question."))}`;
  const productName = (p) => (p.name && typeof p.name === "object" ? p.name[lang] || p.name.en : p.name);
  const articleTitle = (a) => (a.title && typeof a.title === "object" ? a.title[lang] || a.title.en : a.title);

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={t.open}
          className="fixed bottom-5 right-5 z-50 w-14 h-14 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-2xl flex items-center justify-center hover:scale-110 transition-transform"
        >
          <FaCommentDots size={24} />
          <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-green-500 border-2 border-white" aria-hidden="true" />
        </button>
      )}

      {open && (
        <section
          role="dialog"
          aria-label={t.title}
          dir={fa ? "rtl" : "ltr"}
          className="fixed z-50 bottom-4 right-4 left-4 sm:left-auto sm:w-[22rem] max-h-[80vh] flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-[#15181e] border border-amber-500/30 shadow-2xl text-gray-800 dark:text-gray-100"
        >
          <header className="bg-gradient-to-r from-amber-500 to-amber-600 text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center"><FaCommentDots size={14} /></span>
              <div>
                <h2 className="font-black text-sm leading-tight">{t.title}</h2>
                <p className="text-[10px] text-white/80">{t.sub}</p>
              </div>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label={t.close} className="w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center">
              <FaTimes size={13} />
            </button>
          </header>

          <div ref={listRef} role="log" aria-live="polite" className="flex-1 overflow-y-auto px-3 py-3 space-y-3 min-h-[14rem]">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? (fa ? "justify-start" : "justify-end") : fa ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[88%] rounded-2xl px-3 py-2 text-[13px] leading-6 whitespace-pre-line ${m.role === "user" ? "bg-amber-500 text-black" : "bg-gray-100 dark:bg-white/10"}`}>
                  {m.text}
                  {m.products?.length > 0 && (
                    <ul className="mt-2 space-y-1.5">
                      {m.products.map((p) => (
                        <li key={p._id}>
                          <Link to={`/product/${p.slug}`} onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-xl bg-white dark:bg-black/30 p-1.5 hover:ring-1 hover:ring-amber-500">
                            {p.thumbnail && <img width="400" height="400" src={p.thumbnail} alt="" loading="lazy" className="w-10 h-10 object-contain rounded-lg bg-gray-50" />}
                            <span className="flex-1 min-w-0">
                              <span className="block text-xs font-bold truncate">{productName(p)}</span>
                              {typeof p.price === "number" && <span className="block text-[11px] text-amber-600 font-semibold">{p.price.toLocaleString()} {t.price}</span>}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                  {m.articles?.length > 0 && (
                    <ul className="mt-2 space-y-1">
                      {m.articles.map((a) => (
                        <li key={a.slug}>
                          <Link to={`/blog/${a.slug}`} onClick={() => setOpen(false)} className="block text-xs text-amber-700 dark:text-amber-400 hover:underline">📄 {articleTitle(a)}</Link>
                        </li>
                      ))}
                    </ul>
                  )}
                  {m.handoff && (
                    <a href={waLink(m.question)} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#25D366] text-black text-xs font-bold px-3 py-1.5">
                      <FaWhatsapp /> {t.wa}
                    </a>
                  )}
                </div>
              </div>
            ))}
            {busy && <p className="text-xs text-gray-400" aria-hidden="true">…</p>}
            {messages.length <= 1 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {SUGGESTIONS[lang].map((s) => (
                  <button key={s} type="button" onClick={() => ask(s)} className="text-[11px] px-2.5 py-1 rounded-full border border-amber-500/40 text-amber-700 dark:text-amber-300 hover:bg-amber-500/10">
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={(e) => { e.preventDefault(); ask(input); }} className="border-t border-gray-200 dark:border-white/10 p-2 flex items-center gap-2">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={300}
              placeholder={t.ph}
              aria-label={t.ph}
              className="flex-1 min-w-0 rounded-full bg-gray-100 dark:bg-white/10 px-4 py-2 text-sm outline-none focus:ring-1 focus:ring-amber-500"
            />
            <button type="submit" aria-label={t.send} disabled={!input.trim() || busy} className="w-9 h-9 shrink-0 rounded-full bg-amber-500 text-black flex items-center justify-center disabled:opacity-40">
              <FaPaperPlane size={13} className={fa ? "-scale-x-100" : ""} />
            </button>
          </form>

          <footer className="px-3 pb-2.5 pt-1.5 border-t border-gray-100 dark:border-white/5">
            <p className="text-[10px] text-gray-400 text-center mb-1.5">{t.hint}</p>
            <div className="flex items-center justify-center gap-3 text-gray-500 dark:text-gray-400" aria-label={t.social}>
              {SOCIALS.map((s) => (
                <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.name} title={s.name} className={`transition-colors ${s.hover}`}>
                  {s.icon}
                </a>
              ))}
            </div>
          </footer>
        </section>
      )}
    </>
  );
}
