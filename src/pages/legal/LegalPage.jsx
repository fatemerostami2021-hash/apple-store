import { useTranslation } from "react-i18next";
import { SEOHead } from "../../components/seo/SEOHead";

const UPDATED = "2026-11-29";

const CONTENT = {
  privacy: {
    fa: {
      title: "حریم خصوصی",
      blocks: [
        ["چه چیزی ذخیره می‌شود؟", "این سایت فقط اطلاعات ضروری را در مرورگر خودتان (localStorage) نگه می‌دارد: سبد خرید، زبان انتخابی، حالت روشن/تیره، و اینکه این اطلاعیه را دیده‌اید. این اطلاعات روی دستگاه شما می‌ماند و به سرور ارسال نمی‌شود."],
        ["کوکی و ردیابی", "سایت کوکی تبلیغاتی، ابزار ردیابی یا تحلیل رفتار ندارد. اگر در آینده ابزار تحلیلی اضافه شود، قبل از فعال‌شدن از شما اجازه گرفته می‌شود."],
        ["ثبت سفارش", "درخواست سفارش با واتساپ انجام می‌شود. نام، تلفن و آدرسی که وارد می‌کنید فقط داخل پیام واتساپ شما ساخته می‌شود و هر زمان خودتان آن را ارسال کنید برای فروشگاه می‌رود. سایت این اطلاعات را ذخیره نمی‌کند."],
        ["ویدیوهای یوتیوب", "ویدیوهای یوتیوب تا زمانی که دکمه‌ی پخش را نزنید بارگذاری نمی‌شوند. با پخش ویدیو، قوانین حریم خصوصی یوتیوب اعمال می‌شود."],
        ["نظرها و لایک‌ها", "نظرها و لایک‌ها فعلاً فقط روی همین دستگاه ذخیره می‌شوند و برای دیگران دیده نمی‌شوند."],
        ["تماس", "برای هر سؤال درباره‌ی حریم خصوصی با ما تماس بگیرید: fatimarostami963369@gmail.com"],
      ],
    },
    en: {
      title: "Privacy Policy",
      blocks: [
        ["What is stored", "This site keeps only essential data in your own browser (localStorage): your cart, selected language, light/dark theme, and that you have seen the cookie notice. It stays on your device and is not sent to a server."],
        ["Cookies and tracking", "The site has no advertising cookies, trackers or behaviour analytics. If analytics is added later, we will ask for your permission before turning it on."],
        ["Order requests", "Orders are requested through WhatsApp. The name, phone and address you type are only used to build your WhatsApp message and reach the store when you send it yourself. The site does not store them."],
        ["YouTube videos", "YouTube videos do not load until you press play. Once you play one, YouTube's own privacy rules apply."],
        ["Comments and likes", "Comments and likes are currently stored only on this device and are not visible to others."],
        ["Contact", "Questions about privacy: fatimarostami963369@gmail.com"],
      ],
    },
  },
  terms: {
    fa: {
      title: "قوانین استفاده",
      blocks: [
        ["اطلاعات محصولات", "مشخصات، تصاویر و قیمت‌های سایت جنبه‌ی اطلاع‌رسانی دارند. قیمت نهایی، موجودی و زمان تحویل هنگام ثبت درخواست سفارش در واتساپ تأیید می‌شود."],
        ["ثبت سفارش", "فعلاً پرداخت آنلاین در سایت وجود ندارد. «ثبت درخواست سفارش» فقط یک پیام آماده برای فروشگاه می‌سازد و تا تأیید فروشگاه، سفارش قطعی نیست."],
        ["ارسال و گارانتی", "هزینه و زمان ارسال و شرایط گارانتی به هر محصول بستگی دارد و در گفتگو اعلام می‌شود."],
        ["علائم تجاری", "Apple، iPhone، iPad، MacBook، Samsung، Galaxy و نام‌های مشابه متعلق به صاحبان آن‌هاست. این سایت فروشگاه رسمی این شرکت‌ها نیست مگر خلاف آن اعلام شود."],
        ["محتوا", "مقالات و تصاویر سایت برای اطلاع‌رسانی هستند و کپی تجاری آن‌ها بدون اجازه مجاز نیست."],
        ["تغییر قوانین", "این قوانین ممکن است به‌روزرسانی شوند. نسخه‌ی فعلی همین صفحه است."],
      ],
    },
    en: {
      title: "Terms of Service",
      blocks: [
        ["Product information", "Specifications, images and prices on the site are informational. The final price, stock and delivery time are confirmed when you send your order request on WhatsApp."],
        ["Ordering", "There is no online payment on the site yet. “Order request” only prepares a message for the store; an order is not final until the store confirms it."],
        ["Shipping and warranty", "Shipping cost, delivery time and warranty terms depend on the product and are confirmed in chat."],
        ["Trademarks", "Apple, iPhone, iPad, MacBook, Samsung, Galaxy and similar names belong to their owners. This site is not an official store of these companies unless stated otherwise."],
        ["Content", "Articles and images are provided for information; commercial copying without permission is not allowed."],
        ["Changes", "These terms may be updated. The current version is the one on this page."],
      ],
    },
  },
};

export default function LegalPage({ kind }) {
  const { i18n } = useTranslation();
  const lang = i18n.language === "fa" ? "fa" : "en";
  const c = CONTENT[kind][lang];
  return (
    <div dir={lang === "fa" ? "rtl" : "ltr"} className="max-w-3xl mx-auto px-4 py-12">
      <SEOHead title={c.title} lang={lang} url={`/${kind}`} />
      <h1 className="text-3xl font-black mb-2">{c.title}</h1>
      <p className="text-sm opacity-60 mb-8">{lang === "fa" ? "آخرین به‌روزرسانی" : "Last updated"}: {UPDATED}</p>
      <div className="space-y-6">
        {c.blocks.map(([h, p]) => (
          <section key={h}>
            <h2 className="text-lg font-bold text-amber-600 dark:text-amber-400 mb-1">{h}</h2>
            <p className="leading-8 opacity-90">{p}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
