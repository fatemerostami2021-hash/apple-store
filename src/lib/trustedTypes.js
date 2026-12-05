// Trusted Types (a browser protection against script injection).
// The security headers (vercel.json) tell the browser: "only trusted values may be written into HTML or
// script sinks". We create exactly three policies; anything else is refused:
//   - "dompurify"    : created by the DOMPurify library itself for cleaned article HTML
//   - "article-html" : used only AFTER DOMPurify has cleaned the HTML (see ArticleContent.jsx)
//   - "html"         : created by the Swiper slider library (pass-through, used for its own markup)
//   - "default"      : same-origin script URLs only (the service worker); for HTML it accepts plain
//                      text only (no "<"), which is what the typing-effect library needs to add its cursor CSS.
const tt = typeof window !== "undefined" ? window.trustedTypes : undefined;
let articlePolicy = null;

if (tt && tt.createPolicy) {
  try {
    tt.createPolicy("default", {
      createHTML: (html) => {
        if (html.includes("<")) throw new TypeError("Blocked untrusted HTML");
        return html; // plain text cannot create elements or scripts
      },
      createScriptURL: (url) => {
        if (new URL(url, window.location.href).origin === window.location.origin) return url;
        throw new TypeError("Blocked cross-origin script URL");
      },
    });
  } catch {
    /* already created */
  }
  try {
    articlePolicy = tt.createPolicy("article-html", { createHTML: (s) => s });
  } catch {
    /* already created */
  }
}

/** Wrap an HTML string that is already safe (cleaned by DOMPurify, or our own bundled content). */
export const trustedHTML = (html) => (articlePolicy ? articlePolicy.createHTML(html) : html);
