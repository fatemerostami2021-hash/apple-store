import "./lib/trustedTypes";
import "./lib/installStaticApi";
import { StrictMode } from "react";
import { LazyMotion, domAnimation } from "framer-motion";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import "./i18n";
import App from "./App.jsx";

// The browser may fire "install available" before the lazy install popup exists, so keep the event here.
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  window.__installPrompt = e;
});

// Start React only after the (non-blocking) stylesheets have arrived, so nothing flashes unstyled.
function cssReady() {
  const links = [...document.querySelectorAll("link[data-async-css]")];
  const waits = links.map(
    (l) =>
      new Promise((res) => {
        if (l.sheet) return res();
        l.addEventListener("load", res, { once: true });
        l.addEventListener("error", res, { once: true });
      })
  );
  return Promise.race([Promise.all(waits), new Promise((r) => setTimeout(r, 4000))]).then(() => {
    links.forEach((l) => (l.media = "all"));
  });
}

cssReady().then(() => {
  createRoot(document.getElementById("root")).render(
    <StrictMode>
      <LazyMotion features={domAnimation}>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </LazyMotion>
    </StrictMode>
  );
});

// If a lazy chunk from an older deploy is missing, reload once to get the new files.
window.addEventListener("vite:preloadError", () => {
  if (!sessionStorage.getItem("chunk-reload")) {
    sessionStorage.setItem("chunk-reload", "1");
    window.location.reload();
  }
});
