import { CartProvider } from "./hooks/useCart.jsx";
import { Routes, Route, Navigate, useParams } from "react-router-dom";
import Header from "./components/layout/header/Header";
import Footer from "./components/layout/footer/Footer";
import CookieNotice from "./components/ui/CookieNotice";
import AppOpenSplash from "./components/ui/AppOpenSplash";
import ScrollToTop from "./components/ScrollToTop";
import "./i18n";
import { useTheme } from "./store/theme";
import { useTranslation } from "react-i18next";
import { useEffect, useState, lazy, Suspense } from "react";
import { FEATURES } from "./config/features";

import Home from "./pages/Home";

const SupportChat = lazy(() => import("./components/chat/SupportChat"));
const InstallPrompt = lazy(() => import("./components/ui/InstallPrompt"));
const GalaxyBackground = lazy(() => import("./components/GalaxyBackground"));
const Products = lazy(() => import("./pages/Products"));
const ProductPage = lazy(() => import("./pages/ProductPage"));
const About = lazy(() => import("./pages/About"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const Cart = lazy(() => import("./pages/Cart"));
const CheckoutPage = lazy(() => import("./pages/CheckoutPage"));
const LegalPage = lazy(() => import("./pages/legal/LegalPage"));
const BlogPage = lazy(() => import("./pages/blog/BlogPage"));
const ArticlePage = lazy(() => import("./pages/blog/ArticlePage"));
const IphonePage = lazy(() => import("./pages/apple/IphonePage"));
const WatchPage = lazy(() => import("./pages/apple/WatchPage"));
const IpadPage = lazy(() => import("./pages/apple/IpadPage"));
const MacbookPage = lazy(() => import("./pages/apple/MacbookPage"));
const AirpodsPage = lazy(() => import("./pages/apple/AirpodsPage"));
const SamsungPage = lazy(() => import("./pages/samsung/SamsungPage"));
const AccessoriesPage = lazy(() => import("./pages/accessories/AccessoriesPage"));
const ArticleAppleWatchUltra4 = lazy(() => import("./pages/products/watch/article/ArticleAppleWatchUltra4"));
const ArticleAppleWatchUltra3 = lazy(() => import("./pages/products/watch/article/ArticleAppleWatchUltra3"));
const ArticleAppleWatchSeries12 = lazy(() => import("./pages/products/watch/article/ArticleAppleWatchSeries12"));
const ArticleAppleWatchSE3 = lazy(() => import("./pages/products/watch/article/ArticleAppleWatchSE3"));
const IPhoneEvolutionArticle = lazy(() => import("./pages/articles/IPhoneEvolutionArticle"));

function ProductSlugRedirect() {
  const { slug } = useParams();
  return <Navigate to={`/product/${slug}`} replace />;
}

function PageFallback() {
  // Reserve a full viewport so the footer does not jump while a page chunk loads.
  return <div className="min-h-[70vh] w-full" aria-busy="true" />;
}

/** 3D galaxy only on large, motion-friendly screens in dark mode. */
function useShowGalaxy(theme) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const mqW = window.matchMedia("(min-width: 1024px)");
    const mqM = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setShow(theme === "dark" && mqW.matches && !mqM.matches);
    update();
    mqW.addEventListener("change", update);
    mqM.addEventListener("change", update);
    return () => {
      mqW.removeEventListener("change", update);
      mqM.removeEventListener("change", update);
    };
  }, [theme]);
  return show;
}

export default function App() {
  const { theme } = useTheme();
  const { i18n } = useTranslation();
  const showGalaxy = useShowGalaxy(theme);
  // chat button, install popup and welcome splash are not needed for the first screen
  const [widgetsReady, setWidgetsReady] = useState(false);
  useEffect(() => {
    const go = () => setWidgetsReady(true);
    if (document.readyState === "complete") {
      const t = setTimeout(go, 800);
      return () => clearTimeout(t);
    }
    window.addEventListener("load", go, { once: true });
    return () => window.removeEventListener("load", go);
  }, []);

  useEffect(() => {
    document.documentElement.dir = i18n.language === "fa" ? "rtl" : "ltr";
    document.documentElement.lang = i18n.language === "fa" ? "fa" : "en";
  }, [i18n.language]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const authRoute = (el) => (FEATURES.accounts ? el : <Navigate to="/" replace />);

  return (
    <CartProvider>
      <div
        className={`relative min-h-screen flex flex-col transition-colors duration-300 ${
          theme === "dark" ? "bg-transparent text-white" : "bg-[#E8F5FF] text-black"
        }`}
        style={{ fontFamily: "IRANYekan, IRANSans, system-ui, sans-serif" }}
      >
        {showGalaxy && (
          <Suspense fallback={null}>
            <GalaxyBackground theme={theme} />
          </Suspense>
        )}
        <Header />
        <main className="flex-1 w-full">
          <Suspense fallback={<PageFallback />}>
            <ScrollToTop />
            <Routes>
              {/* ===== Main pages ===== */}
              <Route path="/" element={<Home />} />
              <Route path="/products" element={<Products />} />
              <Route path="/samsung" element={<SamsungPage />} />
              <Route path="/accessories" element={<AccessoriesPage />} />
              <Route path="/accessories/cases" element={<AccessoriesPage />} />
              <Route path="/accessories/chargers" element={<AccessoriesPage />} />
              <Route path="/accessories/protection" element={<AccessoriesPage />} />
              <Route path="/accessories/cables" element={<AccessoriesPage />} />
              <Route path="/accessories/audio" element={<AccessoriesPage />} />
              <Route path="/products/:slug" element={<ProductSlugRedirect />} />
              <Route path="/product/:id" element={<ProductPage />} />
              <Route path="/about" element={<About />} />

              {/* ===== Accounts (off in the front-only version) ===== */}
              <Route path="/login" element={authRoute(<Login />)} />
              <Route path="/register" element={authRoute(<Register />)} />
              <Route path="/forgot-password" element={authRoute(<ForgotPassword />)} />

              {/* ===== Cart & order request ===== */}
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<CheckoutPage />} />

              {/* ===== Blog ===== */}
              <Route path="/blog" element={<BlogPage />} />
              <Route path="/blog/:slug" element={<ArticlePage />} />
              <Route path="/article/:slug" element={<ArticlePage />} />
              <Route path="/iphone/compare" element={<IPhoneEvolutionArticle />} />
              <Route path="/iphone/:slug" element={<ArticlePage />} />
              <Route path="/articles/:slug" element={<ArticlePage />} />
              <Route path="/articles" element={<Navigate to="/blog" replace />} />

              {/* ===== Apple categories ===== */}
              <Route path="/apple-products/watch" element={<WatchPage />} />
              <Route path="/apple-products/iphone" element={<IphonePage />} />
              <Route path="/apple-products/ipad" element={<IpadPage />} />
              <Route path="/apple-products/macbook" element={<MacbookPage />} />
              <Route path="/apple-products/airpods" element={<AirpodsPage />} />

              {/* ===== Apple Watch articles ===== */}
              <Route path="/apple-products/watch/article/apple-watch-ultra-4" element={<ArticleAppleWatchUltra4 />} />
              <Route path="/apple-products/watch/article/apple-watch-ultra-3" element={<ArticleAppleWatchUltra3 />} />
              <Route path="/apple-products/watch/article/apple-watch-series-12" element={<ArticleAppleWatchSeries12 />} />
              <Route path="/apple-products/watch/article/apple-watch-se-3" element={<ArticleAppleWatchSE3 />} />

              <Route path="/privacy" element={<LegalPage kind="privacy" />} />
              <Route path="/terms" element={<LegalPage kind="terms" />} />

              {/* ===== Admin (removed from the front-only version) ===== */}
              <Route path="/admin/*" element={<Navigate to="/" replace />} />

              <Route path="*" element={<div className="text-center py-20 text-2xl text-gray-500">404</div>} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
        {widgetsReady && (
          <Suspense fallback={null}>
            <SupportChat />
          </Suspense>
        )}
        <CookieNotice />
        <AppOpenSplash />
        {widgetsReady && (
          <Suspense fallback={null}>
            <InstallPrompt />
          </Suspense>
        )}
      </div>
    </CartProvider>
  );
}
