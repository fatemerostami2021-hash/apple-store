// "New" strip at the top of the iPhone page: the two newest iPhones, each links to its product page.
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Sparkles, ArrowRight } from "lucide-react";
import { useProducts } from "../../hooks/useProducts";

const SLUGS = ["iphone-18-pro", "iphone-duo"];

export default function NewIphones() {
  const { i18n } = useTranslation();
  const lang = i18n.language === "fa" ? "fa" : "en";
  const isFa = lang === "fa";
  const { products } = useProducts();
  const items = SLUGS.map((s) => (products || []).find((p) => p.slug === s)).filter(Boolean);
  if (items.length === 0) return null;

  return (
    <section dir={isFa ? "rtl" : "ltr"} className="mx-auto max-w-[1400px] px-4 pt-4 pb-2 sm:px-6" aria-label={isFa ? "جدیدترین آیفون‌ها" : "Newest iPhones"}>
      <div className="mb-4 flex items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D4AF37] px-3 py-1 text-sm font-black text-black">
          <Sparkles size={15} aria-hidden="true" />
          {isFa ? "جدید" : "NEW"}
        </span>
        <h2 className="text-2xl font-black md:text-3xl">{isFa ? "جدیدترین آیفون‌های اپل" : "Apple's newest iPhones"}</h2>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {items.map((p) => (
          <Link
            key={p.slug}
            to={`/product/${p.slug}`}
            className="group flex flex-col overflow-hidden rounded-3xl border border-black/10 bg-gradient-to-br from-neutral-50 to-neutral-200 transition hover:border-[#D4AF37] hover:shadow-xl dark:border-white/10 dark:from-[#16161a] dark:to-[#0b0b0d]"
          >
            <div className="flex aspect-[2.3/1] items-center justify-center p-3">
              <img width="400" height="400" src={p.thumbnail} alt={p.name[lang]} loading="lazy" decoding="async" className="h-full w-full object-contain transition group-hover:scale-[1.03]" />
            </div>
            <div className="flex items-center justify-between gap-3 p-5 pt-2">
              <div className="min-w-0">
                <h3 className="text-xl font-black md:text-2xl">{p.name[lang]}</h3>
                <p className="line-clamp-2 text-base opacity-75">{p.description[lang]}</p>
              </div>
              <span className="flex shrink-0 items-center gap-2 rounded-full bg-black px-4 py-2.5 text-sm font-black text-white dark:bg-[#D4AF37] dark:text-black">
                {isFa ? "مشاهده محصول" : "View product"}
                <ArrowRight size={16} className={isFa ? "rotate-180" : ""} aria-hidden="true" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
