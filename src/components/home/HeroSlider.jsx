import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation } from "swiper/modules";
import { useNavigate } from "react-router-dom";

import "swiper/css";
import "swiper/css/navigation";

import { useTranslation } from "react-i18next";
import { useState, useEffect, useCallback, useRef } from "react";
import {
  HiOutlineShoppingBag,
  HiOutlineSparkles,
  HiOutlineEye,
  HiPlay,
  HiPause,
} from "react-icons/hi";

import HeroBackground from "../../animations/HeroBackground";
import WaveCircleText from "../../animations/WaveCircleText";
import { useTheme } from "../../store/theme";
import { useSlides } from "../../hooks/useSlides";
import { useCart } from "../../hooks/useCart.jsx";

// ============================================================
// 🎥 مسیر ویدیو - فقط یک بار در سطح ماژول محاسبه می‌شود
// (قبلاً new URL() داخل هر رندر کامپوننت اجرا می‌شد؛ چون همه
// اسلایدها یک ویدیوی یکسان دارند، یک‌بار محاسبه کافی است)
// ============================================================
const VIDEO_PATH = new URL(
  "/assets/video/iphon-18-google-flow.mp4",
  import.meta.url
).href;

// ============================================================
// 🎥 کامپوننت ویدیوی داخل کارت
//
// تغییرات کلیدی نسبت به نسخه قبلی:
// 1) دیگر IntersectionObserver مستقل نداریم. پخش/توقف ویدیو
//    مستقیماً از روی اسلاید فعال سوایپر (isActive) کنترل می‌شود.
//    قبلاً پخش خودکار وابسته به state داخلی «isPlaying» بود که
//    مقدار اولیه‌اش false بود، پس حتی وقتی اسلاید در viewport
//    قرار می‌گرفت هم پخش شروع نمی‌شد (باگ اصلی موبایل).
// 2) استراتژی «پنجره‌ی بارگذاری»: فقط ویدیوی اسلاید فعال +
//    یک اسلاید قبل/بعد واقعاً src می‌گیرد و لود می‌شود. بقیه‌ی
//    اسلایدها فقط یک placeholder سبک نشان می‌دهند. این باعث
//    می‌شود در بار اول به‌جای لود همزمان N ویدیو، فقط ۲ یا ۳
//    ویدیو بارگذاری شوند => سرعت لود صفحه به‌شدت بهتر می‌شود.
// 3) object-cover به object-contain تغییر کرد تا کل فریم ویدیو
//    (نه فقط بخش برش‌خورده‌ی وسط) در موبایل دیده شود.
// ============================================================
// The promo video starts on the visitor's first action (scroll, touch, click, key) or after 12 s,
// whichever comes first. Until then the poster picture is shown, so the video never competes with
// the hero image for bandwidth and does not keep repainting the first screen.
function useIdleGate(delay = 12000) {
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    const events = ["pointerdown", "touchstart", "keydown", "scroll", "wheel"];
    let t;
    const go = () => {
      setIdle(true);
      events.forEach((e) => window.removeEventListener(e, go));
      clearTimeout(t);
    };
    events.forEach((e) => window.addEventListener(e, go, { passive: true, once: true }));
    t = setTimeout(go, delay);
    return () => {
      events.forEach((e) => window.removeEventListener(e, go));
      clearTimeout(t);
    };
  }, [delay]);
  return idle;
}

const FloatingVideo = ({ darkMode, isRTL, isActive, shouldLoad }) => {
  const idle = useIdleGate();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState(null);
  const videoRef = useRef(null);

  // پخش/توقف بر اساس فعال بودن اسلاید (نه IntersectionObserver)
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !shouldLoad || !idle) return;

    if (isActive) {
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // اگر مرورگر پخش خودکار را رد کرد (نادر، چون muted است)
          // فقط نشانگر Play را نگه می‌داریم، کاربر می‌تواند بزند
        });
      }
    } else {
      video.pause();
      try {
        video.currentTime = 0;
      } catch {
        /* noop */
      }
    }
  }, [isActive, shouldLoad, idle]);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch((err) => setError(err.message));
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  // ── اسلایدهایی که هنوز در «پنجره‌ی بارگذاری» نیستند: فقط پلیس‌هولدر سبک ──
  if (!shouldLoad) {
    return (
      <div className="w-full h-full rounded-xl md:rounded-2xl bg-gradient-to-br from-neutral-800/60 to-neutral-900/60 flex items-center justify-center">
        <HiPlay className="w-8 h-8 text-white/30" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full h-full rounded-xl md:rounded-2xl bg-gradient-to-br from-red-500/20 to-amber-500/20 border border-red-500/30 flex items-center justify-center">
        <div className="text-center p-2">
          <svg
            className="w-8 h-8 md:w-12 md:h-12 text-red-400 mx-auto mb-1"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
          <span className="text-xs text-white/70">
            Video Error
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full rounded-xl md:rounded-2xl overflow-hidden relative group/video bg-black">
      {/* ویدیو - object-contain به‌جای object-cover تا کل ویدیو دیده شود */}
      <video
        ref={videoRef}
        src={idle ? VIDEO_PATH : undefined}
        className="w-full h-full object-cover"
        loop
        muted={isMuted}
        playsInline
        preload={isActive ? "metadata" : "none"}
        poster="/assets/video/iphon-18-poster.webp"
        aria-label="Product promo video"
        onLoadedData={() => setIsLoaded(true)}
        onError={() => setError("Failed to load video")}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      >
        <track kind="captions" srcLang="en" label="English" src="/assets/video/hero-captions.vtt" />
      </video>

      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

      <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between gap-1 md:gap-3">
        <button
          onClick={togglePlay}
          className="w-9 h-9 rounded-full bg-black/60 backdrop-blur-md border border-white/30 flex items-center justify-center text-white hover:text-amber-400 hover:border-amber-400/50 transition-all duration-300 hover:scale-110 z-10"
          aria-label={isPlaying ? "Pause" : "Play"}
        >
          {isPlaying ? (
            <HiPause className="w-4 h-4 md:w-5 md:h-5" />
          ) : (
            <HiPlay className="w-4 h-4 md:w-5 md:h-5 ml-0.5" />
          )}
        </button>

        <button
          onClick={toggleMute}
          className="w-9 h-9 rounded-full bg-black/60 backdrop-blur-md border border-white/30 flex items-center justify-center text-white hover:text-amber-400 hover:border-amber-400/50 transition-all duration-300 hover:scale-110 z-10"
          aria-label={isMuted ? "Unmute" : "Mute"}
        >
          {isMuted ? (
            <svg
              className="w-4 h-4 md:w-5 md:h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2"
              />
            </svg>
          ) : (
            <svg
              className="w-4 h-4 md:w-5 md:h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
              />
            </svg>
          )}
        </button>
      </div>

      <div className="absolute top-2 left-2 md:top-3 md:left-3 z-10">
        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-sm border border-white/20 text-white/70 tracking-wider">
          {isRTL ? "تبلیغ" : "Ad"}
        </span>
      </div>

      {!isPlaying && isActive && isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-amber-500/80 backdrop-blur-sm flex items-center justify-center animate-pulse">
            <HiPlay className="w-6 h-6 md:w-8 md:h-8 text-white ml-1" />
          </div>
        </div>
      )}

      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/30">
          <div className="w-8 h-8 md:w-12 md:h-12 border-3 border-white/20 border-t-amber-400 rounded-full animate-spin" />
        </div>
      )}
    </div>
  );
};

// ============================================================
// 📝 اسلایدهای پیش‌فرض - همیشه آماده، مستقل از دیتابیس
// ============================================================
const getDefaultSlides = (isRTL) => [
  {
    id: "default-1",
    brand: "Apple",
    title: isRTL ? "آیفون ۱۷ پرو مکس" : "iPhone 17 Pro Max",
    subtitle: isRTL ? "قدرتمندترین آیفون تاریخ" : "The most powerful iPhone ever",
    description: isRTL
      ? "تراشه A18 پرو · طراحی تیتانیوم · دوربین ۴۸ مگاپیکسل"
      : "A18 Pro chip · Titanium design · 48MP camera",
    image: "/assets/iphone/iphone-17-pro-max.webp",
    price: 1299,
    buttonText: { en: "Buy Now", fa: "خرید" },
    articleSlug: "iphone-17-pro-max",
  },
  {
    id: "default-2",
    brand: "Samsung",
    title: isRTL ? "گلکسی اس۲۶ اولترا" : "Galaxy S26 Ultra",
    subtitle: isRTL ? "بهترین تجربه اندروید" : "The ultimate Android experience",
    description: isRTL
      ? "دوربین ۲۰۰ مگاپیکسل · هوش مصنوعی · قلم S Pen"
      : "200MP camera · AI features · S Pen included",
    image: "/assets/galexy-series-s/galaxy-s-26.webp",
    price: 1199,
    buttonText: { en: "Buy Now", fa: "خرید" },
    articleSlug: "galaxy-s26-ultra",
  },
];

// ============================================================
// 🏠 کامپوننت اصلی HeroSlider
// ============================================================
const AUTOPLAY_DELAY = 5000;

const HeroSlider = () => {
  const { i18n } = useTranslation();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const darkMode = theme === "dark";
  const currentLang = i18n.resolvedLanguage || i18n.language || "fa";
  const isRTL = currentLang.startsWith("fa");

  const { slides: slidesFromDB } = useSlides();

  const [slides, setSlides] = useState(() => getDefaultSlides(isRTL));
  const [usingDefaults, setUsingDefaults] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const swiperRef = useRef(null);
  const started = useIdleGate();

  useEffect(() => {
    if (!slidesFromDB || slidesFromDB.length === 0) return;

    const formatted = slidesFromDB.map((slide, index) => {
      let articleSlug = slide.articleSlug || "";
      if (!articleSlug) {
        const productSlug = slide.productId?.slug || slide.productId || "";
        articleSlug = slide.article || productSlug || "";
      }
      return {
        id: slide._id || `slide-${index}`,
        brand: slide.brand || "Apple",
        title: isRTL ? slide.title?.fa : slide.title?.en,
        subtitle: isRTL ? slide.subtitle?.fa : slide.subtitle?.en,
        description: isRTL ? slide.description?.fa : slide.description?.en,
        image: slide.image || "/images/placeholder.png",
        articleSlug,
        productId: slide.productId?._id || slide.productId || null,
        price: slide.price || slide.productId?.price || 0,
        buttonText: {
          en: slide.buttonText?.en || "Buy Now",
          fa: slide.buttonText?.fa || "خرید",
        },
        order: slide.order ?? index,
        active: slide.active !== false,
        srcSet: slide.srcSet || undefined,
        sizes: slide.sizes || undefined,
        isNew: !!slide.isNew,
        wide: !!slide.wide,
        ctaUrl: slide.ctaUrl || "",
      };
    });

    const seen = new Set();
    const unique = formatted
      .filter((s) => s.active)
      .sort((a, b) => a.order - b.order)
      .filter((s) => (seen.has(s.image) ? false : (seen.add(s.image), true)));

    if (unique.length > 0) {
      setSlides(unique);
      setUsingDefaults(false);
    }
  }, [slidesFromDB, isRTL]);

  useEffect(() => {
    if (usingDefaults) setSlides(getDefaultSlides(isRTL));
  }, [isRTL, usingDefaults]);

  useEffect(() => {
    const swiper = swiperRef.current?.swiper;
    if (swiper) {
      swiper.changeDirection(isRTL ? "rtl" : "ltr");
      swiper.update();
    }
  }, [isRTL]);

  const getButtonText = (slide) =>
    isRTL ? slide.buttonText?.fa || "خرید" : slide.buttonText?.en || "Buy Now";

  const handleAddToCart = (slide) => {
    if (slide.ctaUrl) {
      navigate(slide.ctaUrl);
      return;
    }
    // Slides without a priced product open the shop instead of adding a 0-price line.
    if (!slide.price) {
      navigate(slide.productId ? `/product/${slide.productId}` : "/products");
      return;
    }
    addToCart({
      id: slide.productId || slide.id,
      name: slide.title,
      price: slide.price,
      image: slide.image,
      thumbnail: slide.image,
      qty: 1,
      brand: slide.brand,
    });
    navigate("/cart");
  };

  // Only the active slide and its two neighbours load the video.
  const shouldLoadVideo = useCallback(
    (idx) => {
      const n = slides.length;
      if (n === 0) return false;
      const prev = (activeIndex - 1 + n) % n;
      const next = (activeIndex + 1) % n;
      return idx === activeIndex || idx === prev || idx === next;
    },
    [activeIndex, slides.length]
  );

  // hold the auto-rotation until the visitor interacts (or 7 s pass) so the first screen stays still
  useEffect(() => {
    const ap = swiperRef.current?.swiper?.autoplay;
    if (!ap) return;
    if (started) ap.start();
    else ap.stop();
  }, [started, slides.length, currentLang]);

  const canLoop = slides.length > 3;

  return (
    <section
      dir={isRTL ? "rtl" : "ltr"}
      aria-label={isRTL ? "محصولات ویژه" : "Featured"}
      className="relative w-full overflow-hidden group"
    >
      <HeroBackground darkMode={darkMode} />

      {/* Autoplay progress: pure CSS, no per-frame React state */}
      <div className="absolute top-0 inset-x-0 z-40 h-1 bg-white/10">
        <div
          key={`${activeIndex}-${currentLang}`}
          className="hero-progress h-full bg-gradient-to-r from-amber-400 to-amber-600"
        />
      </div>

      <Swiper
        ref={swiperRef}
        key={`swiper-${currentLang}-${slides.length}`}
        modules={[Autoplay, Navigation]}
        slidesPerView={1}
        loop={canLoop}
        rewind={!canLoop}
        speed={700}
        dir={isRTL ? "rtl" : "ltr"}
        autoplay={{ delay: AUTOPLAY_DELAY, disableOnInteraction: false, pauseOnMouseEnter: true }}
        navigation={{ nextEl: ".hero-next", prevEl: ".hero-prev" }}
        onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
        className="w-full"
      >
        {slides.map((slide, idx) => (
          <SwiperSlide key={`${slide.id}-${currentLang}`}>
            <div className="mx-auto grid w-full max-w-[1400px] items-center gap-6 px-4 pt-6 pb-8 md:grid-cols-2 md:gap-10 md:px-10 md:pt-12 md:pb-14 lg:px-16">
              {/* Media: product image + video share ONE frame */}
              <div className="order-1 md:order-2 w-full">
                <div className="hero-frame overflow-hidden rounded-3xl">
                  <div className={`relative flex items-center justify-center ${slide.wide ? "aspect-[2.2/1] p-3 md:p-4" : "aspect-[4/3] p-4 md:aspect-[16/10] md:p-5"}`}>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute h-1/2 w-1/2 opacity-30 blur-[80px]"
                      style={{
                        background: darkMode
                          ? "radial-gradient(circle, rgba(212,175,55,.8), transparent 70%)"
                          : "radial-gradient(circle, #3b82f6, transparent 70%)",
                      }}
                    />
                    <img
                      src={slide.image}
                      srcSet={slide.srcSet}
                      sizes={slide.sizes}
                      alt={slide.title}
                      draggable={false}
                      width="800"
                      height="600"
                      loading={idx === 0 ? "eager" : "lazy"}
                      fetchpriority={idx === 0 ? "high" : "auto"}
                      decoding="async"
                      className="relative h-full w-full object-contain select-none drop-shadow-[0_30px_50px_rgba(0,0,0,0.35)]"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "/images/placeholder.png";
                      }}
                    />
                  </div>
                  <div className="aspect-[21/9] md:aspect-[24/9] w-full border-t border-white/10">
                    <FloatingVideo
                      darkMode={darkMode}
                      isRTL={isRTL}
                      isActive={idx === activeIndex}
                      shouldLoad={shouldLoadVideo(idx)}
                    />
                  </div>
                </div>
              </div>

              {/* Text */}
              <div className="order-2 md:order-1 flex flex-col items-start gap-3 md:gap-4">
                <p className="hero-brand flex items-center gap-2 text-sm font-extrabold">
                  {slide.isNew && (
                    <span className="rounded-full bg-[#D4AF37] px-3 py-1 text-xs font-black tracking-normal text-black">
                      {isRTL ? "جدید" : "NEW"}
                    </span>
                  )}
                  <HiOutlineSparkles className="text-amber-400 text-lg shrink-0" />
                  <span>{slide.brand}</span>
                </p>

                <h2 className="hero-title text-3xl font-black leading-tight sm:text-4xl lg:text-5xl bg-gradient-to-r from-amber-400 via-amber-500 to-yellow-600 bg-clip-text text-transparent">
                  {slide.title}
                </h2>

                {slide.subtitle && (
                  <p className="text-lg font-bold leading-snug opacity-90 md:text-xl">{slide.subtitle}</p>
                )}

                {slide.description && (
                  <p className="max-w-xl text-base leading-relaxed opacity-75 md:text-lg line-clamp-3">
                    {slide.description}
                  </p>
                )}

                <div className="mt-2 flex w-full flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => handleAddToCart(slide)}
                    className="hero-btn flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-base font-black"
                  >
                    <span>{getButtonText(slide)}</span>
                    {!slide.ctaUrl && <HiOutlineShoppingBag className="h-5 w-5 shrink-0" />}
                  </button>

                  {slide.articleSlug && (
                    <button
                      type="button"
                      onClick={() => navigate(`/articles/${slide.articleSlug}`)}
                      className="flex items-center justify-center gap-2 rounded-full border-2 border-amber-500/60 px-6 py-3.5 text-base font-black text-amber-500 transition-colors hover:bg-amber-500 hover:text-black"
                    >
                      <HiOutlineEye className="h-5 w-5 shrink-0" />
                      <span className="whitespace-nowrap">{isRTL ? "مشاهده مقاله" : "View Article"}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Arrows: desktop only, they appear on hover */}
      <button
        type="button"
        className="hero-prev absolute left-4 top-1/2 z-30 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white opacity-0 backdrop-blur-md transition hover:text-amber-400 group-hover:opacity-100 focus:opacity-100 md:flex"
        aria-label={isRTL ? "قبلی" : "Previous"}
      >
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <button
        type="button"
        className="hero-next absolute right-4 top-1/2 z-30 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white opacity-0 backdrop-blur-md transition hover:text-amber-400 group-hover:opacity-100 focus:opacity-100 md:flex"
        aria-label={isRTL ? "بعدی" : "Next"}
      >
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
        </svg>
      </button>


      <style>{`
        .hero-frame {
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.14);
          box-shadow: 0 24px 60px rgba(0,0,0,0.35);
        }
        html.dark .hero-frame { background: rgba(20,20,20,0.55); border-color: rgba(255,255,255,0.08); }
        .hero-brand { letter-spacing: .12em; color: #fbbf24; }
        .hero-btn {
          background: linear-gradient(135deg, #000 0%, #1a1a1a 100%);
          color: #fff;
          box-shadow: 0 8px 25px rgba(0,0,0,.35);
          transition: transform .2s ease, box-shadow .2s ease;
        }
        .hero-btn:hover { transform: translateY(-2px); box-shadow: 0 14px 34px rgba(0,0,0,.45); }
        html.dark .hero-btn { background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%); color: #000; }
        .hero-progress { width: 0; animation: heroProgress ${AUTOPLAY_DELAY}ms linear forwards; }
        .group:hover .hero-progress { animation-play-state: paused; }
        @keyframes heroProgress { from { width: 0; } to { width: 100%; } }
        @keyframes blink { 0%,100% { opacity: 1; } 50% { opacity: .35; } }
        .animate-pulse { animation: blink 1.4s ease-in-out infinite; }
      `}</style>
    </section>
  );
};

export default HeroSlider;
