/**
 * Site assistant engine (no server, no AI API key).
 * It answers from the site's OWN content: products, articles and a small FAQ.
 * It is a search/FAQ assistant, not a generative AI — it never invents facts;
 * when it cannot find something it hands the visitor over to the store on WhatsApp.
 * Bilingual: Persian + English.
 */

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";

export function normalize(input = "") {
  return String(input)
    .toLowerCase()
    .replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)))
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/ۀ/g, "ه")
    .replace(/[\u200c\u200f\u064b-\u065f]/g, " ")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const STOP = new Set(
  normalize(
    "و در به از که این را با برای یک است هست من می شه میشه لطفا لطفاً چه چی کجا کدوم قیمت the a an of for to is are what which how do you me i my price want need about درباره بگو بگید توضیح میخوام می خوام"
  ).split(" ")
);

const tokens = (s) => normalize(s).split(" ").filter((t) => t.length > 1 && !STOP.has(t));
const txt = (v, lang) => (v && typeof v === "object" ? v[lang] || v.en || v.fa || "" : v || "");

/* ───────────── FAQ / intents ───────────── */
// Persian words match as substrings; English words only as whole words (so "iphone" never matches "phone").
const intent = (id, fa, en) => ({ id, fa: new RegExp(`(${fa})`), en: new RegExp(`(^| )(${en})( |$)`) });
const INTENTS = [
  intent("greeting", "سلام|درود", "hi|hello|hey"),
  intent("thanks", "ممنون|مرسی", "thanks|thank you"),
  intent("shipping", "ارسال|تحویل|پست|پیک", "shipping|delivery|deliver"),
  intent("payment", "پرداخت|قسط|اقساط", "payment|installment|installments|pay"),
  intent("order", "سفارش|چطور بخرم|چگونه بخرم|خرید کنم", "order|how to buy|how do i buy"),
  intent("warranty", "گارانتی|ضمانت", "warranty|guarantee"),
  intent("contact", "تماس|شماره|تلفن|آدرس|ایمیل|پشتیبان|ساعت کاری", "contact|phone number|address|email|support|hours"),
];
const matchIntent = (n) => INTENTS.find((i) => i.fa.test(n) || i.en.test(n));

export function answerFaq(id, lang, ctx) {
  const fa = lang === "fa";
  switch (id) {
    case "greeting":
      return fa
        ? "سلام! من دستیار سایت هستم. می‌توانید درباره‌ی محصولات اپل و سامسونگ، مقالات سایت، سفارش و تماس بپرسید."
        : "Hello! I'm the site assistant. Ask me about Apple and Samsung products, our articles, ordering or contact details.";
    case "thanks":
      return fa ? "خواهش می‌کنم! اگر سؤال دیگری دارید بپرسید." : "You're welcome! Ask me anything else.";
    case "shipping":
      return fa
        ? "هزینه و زمان ارسال به شهر و محصول بستگی دارد و هنگام ثبت درخواست سفارش در واتساپ با شما هماهنگ می‌شود."
        : "Shipping cost and time depend on your city and the product. They are confirmed with you on WhatsApp when you send your order request.";
    case "payment":
      return fa
        ? "فعلاً پرداخت آنلاین در سایت فعال نیست. سفارش را از سبد خرید به‌صورت درخواست در واتساپ ثبت کنید و روش پرداخت در همان گفتگو تأیید می‌شود."
        : "Online payment is not active on the site yet. Send your order request from the cart via WhatsApp, and the payment method is confirmed in that chat.";
    case "order":
      return fa
        ? "محصول را به سبد اضافه کنید، به «ثبت درخواست سفارش» بروید و نام و آدرس را وارد کنید. پیام آماده‌ی سفارش در واتساپ باز می‌شود و قیمت و موجودی در گفتگو تأیید می‌شود."
        : "Add the product to your cart, open “Order request”, and enter your name and address. A ready-made order message opens in WhatsApp, where price and stock are confirmed.";
    case "warranty":
      return fa
        ? "شرایط گارانتی به هر محصول بستگی دارد. نام محصول را در واتساپ بفرستید تا دقیق پاسخ بدهیم."
        : "Warranty terms depend on the product. Send us the product name on WhatsApp and we will confirm the exact terms.";
    case "contact":
      return fa
        ? `راه‌های تماس: تلفن و واتساپ ${ctx.phone}، ایمیل ${ctx.email}. شهر: شیراز.`
        : `Contact: phone/WhatsApp ${ctx.phone}, email ${ctx.email}. Based in Shiraz, Iran.`;
    default:
      return "";
  }
}

/* ───────────── content search ───────────── */
function scoreFields(qTokens, fields) {
  let score = 0;
  let matched = 0;
  for (const t of qTokens) {
    for (const [text, w] of fields) {
      if (text && text.includes(t)) {
        score += w;
        matched++;
        break;
      }
    }
  }
  // at least half of the meaningful words must match, otherwise it is a coincidence
  return matched / qTokens.length >= 0.5 ? score : 0;
}

export function searchContent(query, { products = [], articles = [] }, lang) {
  const q = tokens(query);
  if (!q.length) return { products: [], articles: [] };

  const prodHits = products
    .map((p) => {
      const name = normalize(`${txt(p.name, "fa")} ${txt(p.name, "en")}`);
      const meta = normalize(`${p.brand} ${p.category} ${p.subCategory || ""} ${(p.tags || []).join(" ")}`);
      const desc = normalize(`${txt(p.description, "fa")} ${txt(p.description, "en")}`);
      const s = scoreFields(q, [[name, 5], [meta, 3], [desc, 1]]);
      return { p, s };
    })
    .filter((x) => x.s >= 3)
    .sort((a, b) => b.s - a.s)
    .slice(0, 3)
    .map((x) => x.p);

  const artHits = articles
    .map((a) => {
      const title = normalize(`${txt(a.title, "fa")} ${txt(a.title, "en")}`);
      const meta = normalize(`${a.brand || ""} ${a.category || ""} ${(a.tags || []).join(" ")}`);
      const body = normalize(`${txt(a.excerpt, "fa")} ${txt(a.excerpt, "en")}`);
      const s = scoreFields(q, [[title, 5], [meta, 3], [body, 1]]);
      return { a, s };
    })
    .filter((x) => x.s >= 3)
    .sort((a, b) => b.s - a.s)
    .slice(0, 3)
    .map((x) => x.a);

  return { products: prodHits, articles: artHits };
}

/**
 * Returns { text, products, articles, handoff } for a visitor message.
 * `handoff` = true when we could not answer and should offer WhatsApp.
 */
export function respond(message, data, lang, ctx) {
  const n = normalize(message);
  const fa = lang === "fa";

  const found = searchContent(message, data, lang);
  const hasContent = found.products.length || found.articles.length;

  const intent = matchIntent(n);
  // Pure small-talk / contact questions are answered by the FAQ even if a word also matches content.
  if (intent && (!hasContent || ["greeting", "thanks", "contact"].includes(intent.id))) {
    return { text: answerFaq(intent.id, lang, ctx), products: [], articles: [], handoff: false };
  }

  if (hasContent) {
    const lead = found.products.length
      ? fa ? "این موارد را در سایت پیدا کردم:" : "Here is what I found on the site:"
      : fa ? "این مقالات می‌توانند کمک کنند:" : "These articles may help:";
    const extra = intent ? `\n\n${answerFaq(intent.id, lang, ctx)}` : "";
    return { text: lead + extra, products: found.products, articles: found.articles, handoff: false };
  }

  return {
    text: fa
      ? "مطمئن نیستم پاسخ دقیقی در سایت پیدا کنم. می‌توانید نام محصول یا موضوع را کوتاه‌تر بنویسید، یا مستقیم از طریق واتساپ از فروشگاه بپرسید."
      : "I couldn't find a reliable answer on the site. Try a shorter product name or topic, or ask the store directly on WhatsApp.",
    products: [],
    articles: [],
    handoff: true,
  };
}

export const SUGGESTIONS = {
  fa: ["قیمت آیفون ۱۶", "گلکسی اس ۲۴ اولترا", "چطور سفارش بدهم؟", "هزینه ارسال چقدر است؟", "راه‌های تماس"],
  en: ["iPhone 16 price", "Galaxy S24 Ultra", "How do I order?", "How much is shipping?", "Contact details"],
};
