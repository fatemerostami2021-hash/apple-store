// Welcome popup shown ONLY when the installed app (home-screen icon) is opened.
// In a normal browser tab this renders nothing. Tap anywhere to skip.
import { useEffect, useState } from "react";
import { AnimatePresence, m as motion } from "framer-motion";
import { useTranslation } from "react-i18next";

const SHOW_MS = 2800;
const SEEN = "app_open_splash_session";

const isStandalone = () =>
  window.matchMedia?.("(display-mode: standalone)").matches || window.navigator.standalone === true;

export default function AppOpenSplash() {
  const { i18n } = useTranslation();
  const fa = i18n.language === "fa";
  const [render, setRender] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!isStandalone()) return;
    try {
      if (sessionStorage.getItem(SEEN)) return; // once per app launch
      sessionStorage.setItem(SEEN, "1");
    } catch {
      /* ignore */
    }
    setRender(true);
    const raf = requestAnimationFrame(() => setVisible(true));
    const timer = setTimeout(() => setVisible(false), SHOW_MS);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, []);

  if (!render) return null;

  return (
    <AnimatePresence onExitComplete={() => setRender(false)}>
      {visible && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={fa ? "خوش آمدید" : "Welcome"}
          dir={fa ? "rtl" : "ltr"}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
          onClick={() => setVisible(false)}
          className="fixed inset-0 z-[110] flex flex-col items-center justify-center bg-black"
          style={{ paddingTop: "env(safe-area-inset-top)", paddingBottom: "env(safe-area-inset-bottom)" }}
        >
          <motion.img
            src="/images/pwa/welcome.webp"
            alt=""
            width="1280"
            height="720"
            decoding="async"
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.4, ease: "easeOut" }}
            className="w-full max-h-[62vh] object-contain"
          />
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.7 }}
            className="mt-6 px-6 text-center"
          >
            <p className="text-3xl font-black tracking-tight text-[#D4AF37]">Apple Store</p>
            <p className="mt-2 text-lg font-semibold text-white/90">{fa ? "خوش آمدید!" : "Welcome back!"}</p>
          </motion.div>
          <p className="absolute bottom-6 text-sm text-white/50" style={{ marginBottom: "env(safe-area-inset-bottom)" }}>
            {fa ? "برای ادامه لمس کنید" : "Tap to continue"}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
