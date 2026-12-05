import React, { useMemo, useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import { useNavigate } from "react-router-dom";
import { m as motion } from "framer-motion";
import { HiOutlineArrowLeft, HiOutlineArrowRight, HiOutlineSparkles } from "react-icons/hi";

import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";

import ProductCard from "./product/ProductCard";
import FeaturedBackground from "../animations/FeaturedBackground";

export default function FeaturedProducts({
  products,
  darkMode = false,
  language = "en",
  title,
  subtitle,
  limit = 8,
  showNavigation = true,
  showPagination = true,
  className = ""
}) {
  const navigate = useNavigate();
  
  const prevRef = useRef(null);
  const nextRef = useRef(null);
  const paginationRef = useRef(null);

  const isFa = language === "fa";
  const isRTL = isFa;

  const stableProducts = useMemo(() => {
    if (!products || products.length === 0) return [];
    return products.filter(p => p.active !== false).slice(0, limit);
  }, [products, limit]);

  // ✅ تعداد اسلایدها برای لوپ
  const slideCount = stableProducts.length;
  const enableLoop = slideCount > 7;

  const content = useMemo(() => ({
    title: title || (isFa ? "محصولات ویژه" : "Featured Products"),
    subtitle: subtitle || (isFa ? "انتخاب برترین‌ها برای شما" : "Top picks curated for you"),
    viewAll: isFa ? "مشاهده همه" : "View All",
    empty: isFa ? "محصولی یافت نشد" : "No products found"
  }), [isFa, title, subtitle]);

  if (stableProducts.length === 0) {
    return (
      <section className={`py-20 w-full ${className}`}>
        <div className="max-w-7xl mx-auto px-6 text-center text-gray-500 dark:text-gray-400">
          {content.empty}
        </div>
      </section>
    );
  }

  return (
    <section
      dir={isRTL ? "rtl" : "ltr"}
      className={`
        relative overflow-hidden py-16 md:py-24 w-full 
        bg-gradient-to-b from-gray-50 via-gray-100 to-gray-50 
        dark:from-neutral-950 dark:via-black dark:to-neutral-950 
        transition-colors duration-700 
        ${className}
      `}
    >
      <FeaturedBackground darkMode={darkMode} />

      <div className="relative z-10 max-w-[1600px] mx-auto px-4 md:px-8 lg:px-12">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-8 md:mb-12 gap-4">
          <div className={`flex-1 ${isRTL ? "md:text-right" : "md:text-left"}`}>
            <div className="flex items-center gap-2 mb-2">
              <HiOutlineSparkles className="text-amber-500 text-lg" />
              <span className="text-sm font-bold text-amber-600 dark:text-amber-400">
                {isFa ? "منتخب" : "Curated"}
              </span>
            </div>
            
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-neutral-900 dark:text-white tracking-tight leading-tight">
              {content.title}
            </h2>
            
            <p className="mt-2 text-base md:text-lg text-neutral-600 dark:text-neutral-400 max-w-xl">
              {content.subtitle}
            </p>
          </div>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate("/products")}
            className="hidden md:flex items-center gap-2 px-6 py-3 rounded-full bg-black dark:bg-white text-white dark:text-black text-sm font-bold tracking-wide hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-colors duration-300 shadow-lg"
          >
            <span>{content.viewAll}</span>
            {isRTL ? <HiOutlineArrowLeft className="w-4 h-4" /> : <HiOutlineArrowRight className="w-4 h-4" />}
          </motion.button>
        </div>

        {/* Swiper */}
        <div className="relative group">
          <Swiper
            modules={[Navigation, Pagination, Autoplay]}
            spaceBetween={24}
            slidesPerView={1.4}
            loop={enableLoop}
            rewind={!enableLoop}
            autoplay={{ delay: 3200, disableOnInteraction: false, pauseOnMouseEnter: true }}
            dir={isRTL ? "rtl" : "ltr"}
            grabCursor={true}
            watchSlidesProgress={true}
            onBeforeInit={(swiper) => {
              swiper.params.navigation.prevEl = prevRef.current;
              swiper.params.navigation.nextEl = nextRef.current;
              swiper.params.pagination.el = paginationRef.current;
            }}
            breakpoints={{
              320: { slidesPerView: 1.3, spaceBetween: 12 },
              480: { slidesPerView: 2.1, spaceBetween: 16 },
              640: { slidesPerView: 2.4, spaceBetween: 20 },
              768: { slidesPerView: 3.1, spaceBetween: 24 },
              1024: { slidesPerView: 3.8, spaceBetween: 28 },
              1280: { slidesPerView: 4.2, spaceBetween: 32 },
            }}
            className="!pb-14 featured-swiper"
          >
            {stableProducts.map((product, index) => {
              const productId = product._id || product.id;
              return (
                <SwiperSlide
                  key={productId || `product-${index}`}
                  className="h-auto"
                >
                  <div className="h-full p-1">
                    <ProductCard product={product} />
                  </div>
                </SwiperSlide>
              );
            })}
          </Swiper>

          {/* Navigation Buttons */}
          {showNavigation && slideCount > 2 && (
            <>
              <button
                ref={prevRef}
                className={`
                  absolute top-1/2 -translate-y-1/2 ${isRTL ? "right-0 md:right-2" : "left-0 md:left-2"} 
                  z-20 w-10 h-10 md:w-11 md:h-11 rounded-full
                  bg-white/80 dark:bg-neutral-900/80 backdrop-blur-md
                  border border-gray-200 dark:border-neutral-700
                  flex items-center justify-center
                  text-neutral-700 dark:text-neutral-200
                  hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black
                  hover:border-transparent
                  shadow-lg hover:shadow-xl
                  transition-all duration-300
                  opacity-0 group-hover:opacity-100
                  swiper-button-disabled:opacity-30
                `}
                aria-label="Previous"
              >
                <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d={isRTL ? "M9 5l7 7-7 7" : "M15 19l-7-7 7-7"} />
                </svg>
              </button>
              
              <button
                ref={nextRef}
                className={`
                  absolute top-1/2 -translate-y-1/2 ${isRTL ? "left-0 md:left-2" : "right-0 md:right-2"} 
                  z-20 w-10 h-10 md:w-11 md:h-11 rounded-full
                  bg-white/80 dark:bg-neutral-900/80 backdrop-blur-md
                  border border-gray-200 dark:border-neutral-700
                  flex items-center justify-center
                  text-neutral-700 dark:text-neutral-200
                  hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black
                  hover:border-transparent
                  shadow-lg hover:shadow-xl
                  transition-all duration-300
                  opacity-0 group-hover:opacity-100
                `}
                aria-label="Next"
              >
                <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d={isRTL ? "M15 19l-7-7 7-7" : "M9 5l7 7-7 7"} />
                </svg>
              </button>
            </>
          )}

          {/* Pagination */}
          {showPagination && (
            <div ref={paginationRef} className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 flex justify-center gap-1.5 w-full" />
          )}
        </div>

        {/* Mobile View All Button */}
        <div className="mt-8 flex md:hidden justify-center">
          <button
            onClick={() => navigate("/products")}
            className="w-full max-w-xs py-3.5 rounded-full bg-amber-500 text-black text-sm font-bold tracking-wide hover:bg-amber-400 transition-colors shadow-lg"
          >
            {content.viewAll}
          </button>
        </div>
      </div>

      <style>{`
        .featured-swiper .swiper-slide {
          height: auto !important;
          display: flex;
          align-items: stretch;
        }
        .swiper-pagination-bullet {
          width: 8px;
          height: 8px;
          background: #d4d4d4;
          opacity: 0.6;
          transition: all 0.3s ease;
        }
        html.dark .swiper-pagination-bullet {
          background: #525252;
        }
        .swiper-pagination-bullet-active {
          width: 24px;
          border-radius: 12px;
          background: #D4AF37 !important;
          opacity: 1;
        }
        @media (max-width: 480px) {
          .swiper-pagination-bullet {
            width: 6px;
            height: 6px;
          }
          .swiper-pagination-bullet-active {
            width: 16px;
          }
        }
      `}</style>
    </section>
  );
}
