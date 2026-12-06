// src/pages/ProductPage.jsx
// Product page in the "marketplace" layout: gallery | key facts | buy box,
// then tabs (Introduction / Specifications / Reviews) and similar products.
import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ChevronLeft, ChevronRight, ShoppingCart, Bell, Check, Minus, Plus, BookOpen } from "lucide-react";
import { SEOHead } from "../components/seo/SEOHead";
import { useCart } from "../hooks/useCart";
import { useProducts } from "../hooks/useProducts";
import ProductCard from "../components/product/ProductCard";

const PLACEHOLDER = "/images/placeholder.png";

function SafeImg({ src, alt, className, priority = false }) {
  const [s, setS] = useState(src || PLACEHOLDER);
  useEffect(() => setS(src || PLACEHOLDER), [src]);
  return (
    <img width="400" height="400"
      src={s}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchpriority={priority ? "high" : "low"}
      decoding="async"
      onError={() => setS(PLACEHOLDER)}
      className={className}
    />
  );
}

const T = {
  fa: {
    store: "فروشگاه", intro: "معرفی", specs: "مشخصات", reviews: "دیدگاه‌ها", features: "ویژگی‌های کلیدی",
    similar: "کالاهای مشابه", inStock: "موجود در انبار", out: "ناموجود", soon: "به‌زودی",
    soonText: "این محصول هنوز به فروشگاه نرسیده است. ایمیل‌تان را بگذارید تا خبرتان کنیم.",
    notify: "خبرم کن", email: "ایمیل شما", send: "ثبت", sent: "ثبت شد. به محض موجود شدن خبرتان می‌کنیم.",
    add: "افزودن به سبد خرید", added: "به سبد اضافه شد", qty: "تعداد", article: "خواندن مقاله",
    noReviews: "هنوز دیدگاهی برای این محصول ثبت نشده است.", price: "قیمت", toman: "تومان",
    brand: "برند", category: "دسته‌بندی", status: "وضعیت", notFound: "محصول یافت نشد", back: "بازگشت به فروشگاه",
    launch: "اطلاعات عرضه", prev: "قبلی", next: "بعدی",
  },
  en: {
    store: "Store", intro: "Overview", specs: "Specifications", reviews: "Reviews", features: "Key features",
    similar: "Similar products", inStock: "In stock", out: "Out of stock", soon: "Coming soon",
    soonText: "This product has not reached the store yet. Leave your email and we will let you know.",
    notify: "Notify me", email: "Your email", send: "Submit", sent: "Done. We will email you as soon as it is available.",
    add: "Add to cart", added: "Added to cart", qty: "Quantity", article: "Read the article",
    noReviews: "There are no reviews for this product yet.", price: "Price", toman: "Toman",
    brand: "Brand", category: "Category", status: "Status", notFound: "Product not found", back: "Back to store",
    launch: "Launch info", prev: "Previous", next: "Next",
  },
};

export default function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { i18n } = useTranslation();
  const { add } = useCart();
  const { products, loading } = useProducts();
  const lang = i18n.language === "fa" ? "fa" : "en";
  const isRTL = lang === "fa";
  const t = T[lang];

  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [imgIdx, setImgIdx] = useState(0);
  const [tab, setTab] = useState("intro");
  const [email, setEmail] = useState("");
  const [notified, setNotified] = useState(false);
  const [notifyOpen, setNotifyOpen] = useState(false);
  const tabsRef = useRef(null);

  const gl = useCallback(
    (v) => (!v ? "" : typeof v === "object" ? v[lang] || v.en || Object.values(v)[0] || "" : String(v)),
    [lang]
  );

  const product = useMemo(
    () => (products || []).find((p) => p.slug === id || String(p._id) === id) || null,
    [products, id]
  );

  useEffect(() => {
    setImgIdx(0);
    setQty(1);
    setTab("intro");
    setNotified(false);
    setNotifyOpen(false);
  }, [id]);

  const similar = useMemo(() => {
    if (!product) return [];
    const others = (products || []).filter((p) => p.slug !== product.slug);
    const score = (p) => (p.category === product.category ? 2 : 0) + (p.brand === product.brand ? 1 : 0);
    return others
      .map((p) => ({ p, s: score(p) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 10)
      .map((x) => x.p);
  }, [products, product]);

  if (loading && !product)
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#D4AF37] border-t-transparent" />
      </div>
    );

  if (!product)
    return (
      <div dir={isRTL ? "rtl" : "ltr"} className="flex min-h-[60vh] flex-col items-center justify-center gap-5">
        <p className="text-neutral-500">{t.notFound}</p>
        <button onClick={() => navigate("/")} className="rounded-full bg-[#D4AF37] px-5 py-2.5 text-sm font-bold text-black">
          {t.back}
        </button>
      </div>
    );

  const name = gl(product.name);
  const desc = gl(product.description) || `${name} — ${product.brand}`;
  const comingSoon = product.status === "coming-soon";
  const available = product.inStock !== false && !comingSoon;
  const images = [product.thumbnail, product.image, ...(product.images || []), ...(product.gallery || [])]
    .filter(Boolean)
    .filter((v, i, a) => a.indexOf(v) === i);
  const highlights = product.highlights?.[lang] || [];
  const specRows =
    product.specs?.[lang] ||
    [
      [t.brand, product.brand],
      [t.category, product.category],
      [t.status, available ? t.inStock : comingSoon ? t.soon : t.out],
    ];
  const price = product.price ? `${product.price.toLocaleString()} ${t.toman}` : "";

  const handleAdd = () => {
    add(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2200);
  };

  const submitNotify = (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return;
    try {
      const list = JSON.parse(localStorage.getItem("notify-me") || "[]");
      list.push({ slug: product.slug, email, at: Date.now() });
      localStorage.setItem("notify-me", JSON.stringify(list));
    } catch {
      /* storage can be blocked */
    }
    setNotified(true);
  };

  const goTab = (k) => {
    setTab(k);
    tabsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const panel = "rounded-2xl border border-neutral-200 bg-white dark:border-white/10 dark:bg-neutral-900";
  const Chev = isRTL ? ChevronRight : ChevronLeft;

  return (
    <div dir={isRTL ? "rtl" : "ltr"} className="min-h-screen bg-neutral-50 transition-colors dark:bg-neutral-950">
      <SEOHead
        title={name}
        description={desc.slice(0, 155)}
        image={product.thumbnail}
        url={`/product/${product.slug}`}
        type="product"
        lang={lang}
      />

      <div className="mx-auto max-w-[1300px] px-4 pb-16">
        {/* breadcrumb */}
        <nav aria-label="breadcrumb" className="flex flex-wrap items-center gap-2 py-4 text-sm text-neutral-600 dark:text-neutral-400">
          <Link to="/" className="hover:text-[#D4AF37]">{t.store}</Link>
          <span aria-hidden="true">/</span>
          <Link to="/products" className="hover:text-[#D4AF37]">{product.brand}</Link>
          <span aria-hidden="true">/</span>
          <span className="line-clamp-1 text-neutral-800 dark:text-neutral-200">{name}</span>
        </nav>

        {/* top: gallery | info | buy box */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.1fr_1fr_320px]">
          {/* gallery */}
          <section className={`${panel} p-4`} aria-label="gallery">
            <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl bg-neutral-50 dark:bg-black/30 lg:aspect-square">
              <SafeImg src={images[imgIdx]} alt={name} priority className="h-full w-full object-contain p-3" />
              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label={t.prev}
                    onClick={() => setImgIdx((i) => (i - 1 + images.length) % images.length)}
                    className="absolute start-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow dark:bg-neutral-800"
                  >
                    <Chev size={18} />
                  </button>
                  <button
                    type="button"
                    aria-label={t.next}
                    onClick={() => setImgIdx((i) => (i + 1) % images.length)}
                    className="absolute end-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow dark:bg-neutral-800"
                  >
                    <Chev size={18} className="rotate-180" />
                  </button>
                </>
              )}
              {product.isNew && (
                <span className="absolute top-3 start-3 rounded-full bg-[#D4AF37] px-3 py-1 text-xs font-black text-black">
                  {isRTL ? "جدید" : "NEW"}
                </span>
              )}
            </div>
            {images.length > 1 && (
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {images.map((src, i) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setImgIdx(i)}
                    aria-label={`${name} ${i + 1}`}
                    className={`h-16 w-16 overflow-hidden rounded-lg border-2 bg-white ${i === imgIdx ? "border-[#D4AF37]" : "border-transparent"}`}
                  >
                    <SafeImg src={src} alt="" className="h-full w-full object-contain" />
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* key facts */}
          <section className="flex flex-col gap-4">
            <div>
              <span className="text-sm font-bold text-[#7a5f0f] dark:text-[#D4AF37]">{product.brand}</span>
              <h1 className="mt-1 text-3xl font-black leading-tight text-neutral-900 dark:text-white md:text-4xl">{name}</h1>
              <p className="mt-3 text-base leading-relaxed text-neutral-600 dark:text-neutral-300">{desc}</p>
            </div>

            {highlights.length > 0 && (
              <div className={`${panel} p-4`}>
                <h2 className="mb-3 text-base font-black text-neutral-900 dark:text-white">{t.features}</h2>
                <ul className="grid grid-cols-2 gap-2">
                  {highlights.map((h) => (
                    <li key={h} className="rounded-xl bg-neutral-100 px-3 py-2.5 text-sm font-semibold text-neutral-800 dark:bg-white/5 dark:text-neutral-200">
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {product.articleSlug && (
              <Link
                to={`/articles/${product.articleSlug}`}
                className="inline-flex w-fit items-center gap-2 rounded-full border-2 border-[#D4AF37] px-5 py-2.5 text-sm font-black text-[#8a6d12] hover:bg-[#D4AF37] hover:text-black dark:text-[#D4AF37]"
              >
                <BookOpen size={16} aria-hidden="true" />
                {t.article}
              </Link>
            )}
          </section>

          {/* buy box */}
          <aside className={`${panel} h-fit p-5 lg:sticky lg:top-24`} aria-label="buy">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold ${
                available
                  ? "bg-green-50 text-green-700 dark:bg-green-950/60 dark:text-green-400"
                  : comingSoon
                  ? "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400"
                  : "bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400"
              }`}
            >
              {available ? t.inStock : comingSoon ? t.soon : t.out}
            </span>

            {available ? (
              <>
                <p className="mt-4 text-3xl font-black text-neutral-900 dark:text-[#D4AF37]">{price}</p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-sm font-semibold text-neutral-600 dark:text-neutral-300">{t.qty}</span>
                  <div className="flex items-center gap-3 rounded-full border border-neutral-300 px-2 py-1 dark:border-white/20">
                    <button type="button" aria-label="-" onClick={() => setQty((q) => Math.max(1, q - 1))} className="p-1.5"><Minus size={16} /></button>
                    <span className="min-w-6 text-center font-bold text-neutral-900 dark:text-white">{qty}</span>
                    <button type="button" aria-label="+" onClick={() => setQty((q) => Math.min(9, q + 1))} className="p-1.5"><Plus size={16} /></button>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleAdd}
                  className={`mt-5 flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-base font-black transition ${
                    added ? "bg-emerald-500 text-white" : "bg-black text-white hover:-translate-y-0.5 dark:bg-[#D4AF37] dark:text-black"
                  }`}
                >
                  {added ? <Check size={18} /> : <ShoppingCart size={18} />}
                  {added ? t.added : t.add}
                </button>
              </>
            ) : comingSoon ? (
              <div className="mt-4">
                <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">{t.soonText}</p>
                {notified ? (
                  <p className="mt-4 rounded-xl bg-green-50 p-3 text-sm font-semibold text-green-700 dark:bg-green-950/60 dark:text-green-400">{t.sent}</p>
                ) : notifyOpen ? (
                  <form onSubmit={submitNotify} className="mt-4 flex flex-col gap-2">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t.email}
                      dir="ltr"
                      className="w-full rounded-xl border border-neutral-300 bg-transparent px-4 py-3 text-base outline-none focus:border-[#D4AF37] dark:border-white/20 dark:text-white"
                    />
                    <button type="submit" className="rounded-xl bg-[#D4AF37] py-3 text-base font-black text-black">{t.send}</button>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => setNotifyOpen(true)}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#D4AF37] py-3.5 text-base font-black text-black"
                  >
                    <Bell size={18} aria-hidden="true" />
                    {t.notify}
                  </button>
                )}
              </div>
            ) : null}
          </aside>
        </div>

        {/* similar products */}
        {similar.length > 0 && (
          <section className={`${panel} mt-6 p-4`} aria-label={t.similar}>
            <h2 className="mb-3 text-lg font-black text-neutral-900 dark:text-white">{t.similar}</h2>
            <div className="flex gap-3 overflow-x-auto pb-2" style={{ scrollbarWidth: "thin" }}>
              {similar.map((p) => (
                <div key={p.slug} className="w-[210px] shrink-0">
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* tabs */}
        <section ref={tabsRef} className={`${panel} mt-6 scroll-mt-24`} aria-label="details">
          <div role="tablist" className="flex gap-1 overflow-x-auto border-b border-neutral-200 px-3 dark:border-white/10">
            {[["intro", t.intro], ["specs", t.specs], ["reviews", t.reviews]].map(([k, label]) => (
              <button
                key={k}
                role="tab"
                aria-selected={tab === k}
                type="button"
                onClick={() => goTab(k)}
                className={`relative shrink-0 px-5 py-4 text-base font-bold transition-colors ${
                  tab === k ? "text-[#7a5f0f] dark:text-[#D4AF37]" : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
                }`}
              >
                {label}
                {tab === k && <span className="absolute inset-x-3 bottom-0 h-0.5 rounded bg-[#D4AF37]" />}
              </button>
            ))}
          </div>

          <div className="p-5 md:p-7">
            {tab === "intro" && (
              <div className="max-w-3xl">
                <h2 className="mb-3 text-xl font-black text-neutral-900 dark:text-white">{name}</h2>
                <p className="text-base leading-8 text-neutral-700 dark:text-neutral-300">{desc}</p>
                {highlights.length > 0 && (
                  <ul className="mt-4 list-disc space-y-1.5 ps-6 text-base text-neutral-700 dark:text-neutral-300">
                    {highlights.map((h) => <li key={h}>{h}</li>)}
                  </ul>
                )}
              </div>
            )}

            {tab === "specs" && (
              <div className="max-w-3xl overflow-hidden rounded-xl border border-neutral-200 dark:border-white/10">
                <table className="w-full text-start">
                  <caption className="sr-only">{t.specs}</caption>
                  <tbody>
                    {specRows.map(([k, v], i) => (
                      <tr key={k} className={i % 2 ? "bg-neutral-50 dark:bg-white/[0.03]" : ""}>
                        <th scope="row" className="w-2/5 px-4 py-3 text-start text-sm font-semibold text-neutral-600 dark:text-neutral-400 md:text-base">{k}</th>
                        <td className="px-4 py-3 text-sm font-semibold text-neutral-900 dark:text-white md:text-base">{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === "reviews" && <p className="py-6 text-center text-base text-neutral-600 dark:text-neutral-400">{t.noReviews}</p>}
          </div>
        </section>
      </div>
    </div>
  );
}
