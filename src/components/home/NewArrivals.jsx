// src/components/home/NewArrivals.jsx
// Compact "New" slider above the main hero: image, short info, Buy / View buttons
// and a row of related products. Autoplays, swipes on phones, no dots.
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation } from "swiper/modules";
import "swiper/css";
import { Sparkles, ShoppingBag, Eye, ChevronLeft, ChevronRight } from "lucide-react";
import { useProducts } from "../../hooks/useProducts";
import { useCart } from "../../hooks/useCart.jsx";
import { getProductName } from "../../utils/helpers";
import { NEW_ARRIVALS } from "../../data/newArrivals";

const money = (n, fa) => (typeof n === "number" ? `${n.toLocaleString()} ${fa ? "تومان" : "Toman"}` : "");

export default function NewArrivals() {
  const { i18n } = useTranslation();
  const isFa = i18n.language === "fa";
  const lang = isFa ? "fa" : "en";
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { products } = useProducts();
  const [index, setIndex] = useState(0);

  const slides = useMemo(() => {
    const bySlug = new Map((products || []).map((p) => [p.slug, p]));
    return NEW_ARRIVALS.map((n) => {
      const product = bySlug.get(n.slug);
      if (!product) return null;
      const related = n.related.map((s) => bySlug.get(s)).filter(Boolean).slice(0, 3);
      return { ...n, product, related };
    }).filter(Boolean);
  }, [products]);

  if (slides.length === 0) {
    // reserve the space so the page does not jump while the data loads
    return <div className="mx-auto h-[600px] w-full max-w-[1400px] md:h-[400px]" aria-hidden="true" />;
  }

  const buy = (p) => {
    addToCart({
      id: p._id,
      name: getProductName(p, lang),
      price: p.price,
      image: p.thumbnail,
      thumbnail: p.thumbnail,
      qty: 1,
      brand: p.brand,
    });
    navigate("/cart");
  };

  const arrow =
    "absolute bottom-5 z-20 hidden h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur-md transition hover:text-amber-400 md:flex";

  return (
    <section
      dir={isFa ? "rtl" : "ltr"}
      aria-label={isFa ? "جدیدترین محصولات" : "New arrivals"}
      className="relative mx-auto w-full max-w-[1400px] px-4 pt-5 md:px-8 md:pt-8"
    >
      <div className="relative overflow-hidden rounded-3xl border border-black/10 bg-gradient-to-br from-neutral-50 to-neutral-200 shadow-xl dark:border-white/10 dark:from-[#16161a] dark:to-[#0b0b0d]">
        <Swiper
          key={lang}
          modules={[Autoplay, Navigation]}
          slidesPerView={1}
          loop={slides.length > 2}
          rewind={slides.length <= 2}
          speed={600}
          dir={isFa ? "rtl" : "ltr"}
          autoplay={{ delay: 6500, disableOnInteraction: false, pauseOnMouseEnter: true }}
          navigation={{ prevEl: ".new-prev", nextEl: ".new-next" }}
          onSlideChange={(s) => setIndex(s.realIndex)}
        >
          {slides.map(({ product: p, related, tagline, points }, i) => (
            <SwiperSlide key={p.slug}>
              <div className="grid grid-cols-1 items-center gap-4 p-4 md:grid-cols-[1.1fr_0.9fr] md:gap-8 md:p-7">
                {/* Image */}
                <div className="order-1 min-w-0 md:order-2">
                  <div className="relative flex h-[170px] items-center justify-center overflow-hidden rounded-2xl bg-white/60 md:h-[290px] dark:bg-black/40">
                    <img
                      src={p.thumbnail}
                      alt={getProductName(p, lang)}
                      width="800"
                      height="450"
                      loading={i === 0 ? "eager" : "lazy"}
                      fetchpriority={i === 0 ? "high" : "auto"}
                      decoding="async"
                      draggable={false}
                      className={`h-full w-full select-none ${
                        p.thumbnail.endsWith(".webp") ? "object-cover" : "object-contain p-3"
                      }`}
                    />
                  </div>
                </div>

                {/* Info */}
                <div className="order-2 flex min-w-0 flex-col items-start gap-3 md:order-1">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D4AF37] px-3 py-1 text-sm font-black text-black">
                      <Sparkles size={15} aria-hidden="true" />
                      {isFa ? "جدید" : "NEW"}
                    </span>
                    <span className="text-sm font-semibold text-neutral-600 dark:text-neutral-300">{tagline[lang]}</span>
                    <span className="text-sm font-bold text-neutral-400" aria-hidden="true">
                      {index + 1}/{slides.length}
                    </span>
                  </div>

                  <h2 className="text-2xl font-black leading-tight text-neutral-900 md:text-4xl dark:text-white">
                    {getProductName(p, lang)}
                  </h2>

                  <p className="line-clamp-2 max-w-xl text-base leading-relaxed text-neutral-700 md:text-[17px] dark:text-neutral-300">
                    {p.description?.[lang]}
                  </p>

                  <ul className="hidden flex-wrap gap-x-4 md:flex gap-y-1 text-[15px] font-semibold text-neutral-800 dark:text-neutral-200">
                    {points[lang].map((t) => (
                      <li key={t} className="flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#D4AF37]" aria-hidden="true" />
                        {t}
                      </li>
                    ))}
                  </ul>

                  <p className="text-xl font-black text-[#b8921f] dark:text-[#D4AF37]">{money(p.price, isFa)}</p>

                  <div className="flex w-full gap-2.5 md:gap-3">
                    <button
                      type="button"
                      onClick={() => buy(p)}
                      className="flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-black px-3 py-2.5 md:flex-none md:px-6 text-base font-black text-white transition hover:-translate-y-0.5 hover:shadow-lg dark:bg-[#D4AF37] dark:text-black"
                    >
                      <ShoppingBag size={18} aria-hidden="true" />
                      {isFa ? "خرید" : "Buy now"}
                    </button>
                    <Link
                      to={`/product/${p.slug}`}
                      className="flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-[#D4AF37] px-3 py-2.5 md:flex-none md:px-6 text-base font-black text-[#8a6d12] transition hover:bg-[#D4AF37] hover:text-black dark:text-[#D4AF37]"
                    >
                      <Eye size={18} aria-hidden="true" />
                      {isFa ? "مشاهده محصول" : "View product"}
                    </Link>
                  </div>

                  {/* Related products */}
                  {related.length > 0 && (
                    <div className="mt-1 w-full">
                      <p className="mb-1.5 text-sm font-bold text-neutral-500 dark:text-neutral-400">
                        {isFa ? "محصولات مرتبط" : "Related products"}
                      </p>
                      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                        {related.map((r) => (
                          <Link
                            key={r.slug}
                            to={`/product/${r.slug}`}
                            className="flex w-[165px] shrink-0 items-center gap-2 rounded-xl border border-black/10 bg-white/70 p-1.5 transition hover:border-[#D4AF37] dark:border-white/10 dark:bg-white/5"
                          >
                            <img
                              src={r.thumbnail}
                              alt=""
                              loading="lazy"
                              className="h-10 w-10 shrink-0 rounded-lg bg-white object-contain"
                            />
                            <span className="min-w-0 text-[13px] font-bold leading-tight text-neutral-900 dark:text-white">
                              <span className="line-clamp-2">{getProductName(r, lang)}</span>
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

        <button type="button" className={`new-prev end-[72px] ${arrow}`} aria-label={isFa ? "قبلی" : "Previous"}>
          <ChevronLeft size={22} className="rtl:rotate-180" />
        </button>
        <button type="button" className={`new-next end-5 ${arrow}`} aria-label={isFa ? "بعدی" : "Next"}>
          <ChevronRight size={22} className="rtl:rotate-180" />
        </button>
      </div>
      <style>{`.no-scrollbar{scrollbar-width:none}.no-scrollbar::-webkit-scrollbar{display:none}`}</style>
    </section>
  );
}
