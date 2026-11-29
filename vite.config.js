import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import { VitePWA } from "vite-plugin-pwa";

// Absolute site URL for canonical / social tags. On Vercel it is filled automatically
// from the production domain; set SITE_URL yourself to override (e.g. a custom domain).
const SITE_URL = (process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "")).replace(/\/$/, "");
const siteUrlPlugin = () => ({
  name: "site-url-html",
  transformIndexHtml: (html) => html.replace(/__SITE_URL__/g, SITE_URL),
});

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    siteUrlPlugin(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg", "favicon-32.png", "apple-touch-icon.png"],
      manifest: {
        name: "Apple Store | فروشگاه اپل",
        short_name: "Apple Store",
        description: "فروشگاه تخصصی محصولات اپل و سامسونگ",
        lang: "fa",
        dir: "rtl",
        start_url: "/",
        scope: "/",
        display: "standalone",
        background_color: "#000000",
        theme_color: "#000000",
        icons: [
          { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        navigateFallback: "/index.html",
        navigateFallbackDenylist: [/^\/api\//],
        // Precache only the small app shell; everything else is cached the first time it is used.
        globPatterns: ["index.html", "assets/index-*.{js,css}", "assets/{react,router,i18n,motion,swiper}-*.js"],
        maximumFileSizeToCacheInBytes: 1024 * 1024,
        cleanupOutdatedCaches: true,
        skipWaiting: true,
        clientsClaim: true,
        runtimeCaching: [
          { urlPattern: ({ url }) => url.pathname.startsWith("/assets/") && /\.(js|css)$/.test(url.pathname), handler: "StaleWhileRevalidate", options: { cacheName: "app-chunks", expiration: { maxEntries: 80 } } },
          { urlPattern: ({ request }) => request.destination === "image", handler: "CacheFirst", options: { cacheName: "images", expiration: { maxEntries: 150, maxAgeSeconds: 60 * 60 * 24 * 30 }, cacheableResponse: { statuses: [200] } } },
          { urlPattern: ({ request }) => request.destination === "font", handler: "CacheFirst", options: { cacheName: "fonts", expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 } } },
        ],
      },
    }),
  ],
  resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
  server: { port: 5173, host: true },
  build: {
    target: "es2019",
    cssCodeSplit: true,
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        // Heavy libraries get their own cached chunks, loaded only where used.
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (id.includes("/three/")) return "three";
          
          if (id.includes("/framer-motion/") || id.includes("/motion-")) return "motion";
          if (id.includes("/swiper/")) return "swiper";
          if (id.includes("/gsap/")) return "gsap";
          if (id.includes("/i18next") || id.includes("/react-i18next/")) return "i18n";
          if (id.includes("/react-router") || id.includes("/@remix-run/")) return "router";
          if (id.includes("/react/") || id.includes("/react-dom/") || id.includes("/scheduler/")) return "react";
        },
      },
    },
  },
});
