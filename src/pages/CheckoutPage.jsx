import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { HiOutlineArrowLeft } from "react-icons/hi";
import { FaWhatsapp } from "react-icons/fa";
import { useCart } from "../hooks/useCart";
import { WHATSAPP_NUMBER } from "../config/features";

/**
 * Order REQUEST through WhatsApp (BASIC tier).
 * Nothing is paid or stored here: the customer sends the prepared message
 * to the store, and the store confirms price/stock/payment by chat.
 */
export default function CheckoutPage() {
  const navigate = useNavigate();
  const { i18n } = useTranslation();
  const isRTL = i18n.language === "fa";
  const lang = isRTL ? "fa" : "en";
  const { items, total } = useCart();
  const [form, setForm] = useState({ name: "", phone: "", address: "", note: "" });
  const [error, setError] = useState("");

  const cur = isRTL ? "تومان" : "Toman";
  const nameOf = (n) => (n && typeof n === "object" ? n[lang] || n.en || "" : n || "");
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const message = useMemo(() => {
    const lines = items.map((i, n) => `${n + 1}. ${nameOf(i.name)} × ${i.qty || 1} — ${((i.price || 0) * (i.qty || 1)).toLocaleString("en-US")} ${cur}`);
    return [
      isRTL ? "سلام، می‌خواهم این سفارش را ثبت کنم:" : "Hello, I would like to request this order:",
      "",
      ...lines,
      "",
      `${isRTL ? "جمع کل" : "Total"}: ${total.toLocaleString("en-US")} ${cur}`,
      "",
      `${isRTL ? "نام" : "Name"}: ${form.name}`,
      form.phone && `${isRTL ? "تلفن" : "Phone"}: ${form.phone}`,
      form.address && `${isRTL ? "آدرس" : "Address"}: ${form.address}`,
      form.note && `${isRTL ? "توضیحات" : "Note"}: ${form.note}`,
    ].filter((l) => l !== false && l !== undefined && l !== null).join("\n");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, total, form, isRTL]);

  const submit = (e) => {
    e.preventDefault();
    if (!items.length) return setError(isRTL ? "سبد خرید خالی است" : "Your cart is empty");
    if (!form.name.trim()) return setError(isRTL ? "نام الزامی است" : "Name is required");
    setError("");
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  };

  const inp = "w-full px-4 py-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:border-[#D4AF37] transition text-sm";
  const lbl = "block text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-1.5";

  if (!items.length) {
    return (
      <div dir={isRTL ? "rtl" : "ltr"} className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="text-neutral-500">{isRTL ? "سبد خرید شما خالی است." : "Your cart is empty."}</p>
        <Link to="/products" className="px-6 py-3 bg-[#D4AF37] text-black rounded-full font-bold">{isRTL ? "مشاهده محصولات" : "Browse products"}</Link>
      </div>
    );
  }

  return (
    <div dir={isRTL ? "rtl" : "ltr"} className="min-h-screen bg-neutral-50 dark:bg-neutral-950 transition-colors">
      <div className="max-w-4xl mx-auto px-4 py-10">
        <div className="flex items-center gap-4 mb-3">
          <button onClick={() => navigate("/cart")} aria-label={isRTL ? "بازگشت" : "Back"} className="p-2 rounded-xl hover:bg-neutral-200 dark:hover:bg-neutral-800 transition">
            <HiOutlineArrowLeft size={20} className={isRTL ? "rotate-180" : ""} />
          </button>
          <h1 className="text-2xl font-black text-neutral-900 dark:text-white">{isRTL ? "ثبت درخواست سفارش" : "Order request"}</h1>
        </div>
        <p className="text-sm text-neutral-500 mb-8">
          {isRTL
            ? "اطلاعات را وارد کنید؛ پیام آماده‌ی سفارش در واتساپ باز می‌شود. قیمت، موجودی و نحوه‌ی پرداخت در گفتگو تأیید می‌شود."
            : "Fill in your details. A ready-made order message opens in WhatsApp; price, stock and payment are confirmed in chat."}
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <form onSubmit={submit} className="space-y-5" noValidate>
            <div>
              <label htmlFor="co-name" className={lbl}>{isRTL ? "نام کامل *" : "Full name *"}</label>
              <input id="co-name" className={inp} value={form.name} onChange={set("name")} maxLength={80} autoComplete="name" />
            </div>
            <div>
              <label htmlFor="co-phone" className={lbl}>{isRTL ? "شماره تماس" : "Phone"}</label>
              <input id="co-phone" className={inp} value={form.phone} onChange={set("phone")} maxLength={20} inputMode="tel" autoComplete="tel" />
            </div>
            <div>
              <label htmlFor="co-address" className={lbl}>{isRTL ? "آدرس تحویل" : "Delivery address"}</label>
              <textarea id="co-address" className={`${inp} resize-none`} rows={3} value={form.address} onChange={set("address")} maxLength={300} autoComplete="street-address" />
            </div>
            <div>
              <label htmlFor="co-note" className={lbl}>{isRTL ? "توضیحات" : "Note"}</label>
              <textarea id="co-note" className={`${inp} resize-none`} rows={2} value={form.note} onChange={set("note")} maxLength={300} />
            </div>
            {error && <p role="alert" className="text-sm text-red-500 bg-red-50 dark:bg-red-950/40 px-4 py-2 rounded-xl">{error}</p>}
            <button type="submit" className="w-full py-4 bg-[#25D366] text-black rounded-2xl font-black text-sm hover:opacity-90 transition flex items-center justify-center gap-2">
              <FaWhatsapp size={18} />
              {isRTL ? "ارسال سفارش در واتساپ" : "Send order on WhatsApp"}
            </button>
          </form>

          <div className="bg-white dark:bg-neutral-900 rounded-2xl p-6 border border-neutral-100 dark:border-neutral-800 h-fit lg:sticky lg:top-24">
            <h2 className="font-bold text-neutral-900 dark:text-white mb-4 text-sm">{isRTL ? "خلاصه سبد" : "Order summary"}</h2>
            <div className="space-y-3 mb-5 max-h-60 overflow-y-auto">
              {items.map((i) => (
                <div key={i.id} className="flex justify-between items-center gap-3 text-sm">
                  <span className="text-neutral-600 dark:text-neutral-400 line-clamp-1 flex-1">{nameOf(i.name)} ×{i.qty || 1}</span>
                  <span className="font-semibold text-neutral-900 dark:text-white flex-shrink-0">{((i.price || 0) * (i.qty || 1)).toLocaleString()} {cur}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-neutral-100 dark:border-neutral-800 pt-4 flex justify-between font-black text-lg">
              <span className="text-neutral-900 dark:text-white">{isRTL ? "مجموع" : "Total"}</span>
              <span className="text-[#D4AF37]">{total.toLocaleString()} {cur}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
