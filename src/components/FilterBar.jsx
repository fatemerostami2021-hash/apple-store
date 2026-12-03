// src/components/FilterBar.jsx
// One tidy row of chips: [All] | brands | categories.
// Phones: scrolls sideways (swipe), the active chip is kept in view.
// Desktop: centered, everything visible. No backend call needed.
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { FaApple } from "react-icons/fa";
import { LayoutGrid, Smartphone, Tablet, Laptop, Watch, Headphones } from "lucide-react";

const BRANDS = [
  { id: "Apple", fa: "اپل", icon: FaApple },
  { id: "Samsung", fa: "سامسونگ", icon: null },
];
const CATEGORIES = [
  { id: "Phone", fa: "موبایل", icon: Smartphone },
  { id: "Tablet", fa: "تبلت", icon: Tablet },
  { id: "Laptop", fa: "لپ‌تاپ", icon: Laptop },
  { id: "Watch", fa: "ساعت", icon: Watch },
  { id: "Accessory", fa: "لوازم جانبی", icon: Headphones },
];

const FilterBar = ({ activeFilter, setActiveFilter }) => {
  const { i18n } = useTranslation();
  const isFa = i18n.language === "fa";
  const activeRef = useRef(null);

  // keep the selected chip visible when the row is scrollable (phones).
  // Skipped on first render, otherwise the whole page jumps down on load.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    activeRef.current?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [activeFilter]);

  const Chip = ({ id, label, Icon }) => {
    const active = activeFilter === id;
    return (
      <button
        type="button"
        ref={active ? activeRef : null}
        onClick={() => setActiveFilter(id)}
        aria-pressed={active}
        className={`flex shrink-0 snap-center items-center gap-2 rounded-full border px-4 py-2.5 text-[15px] font-bold leading-none whitespace-nowrap transition-all duration-200 md:px-5 md:text-base ${
          active
            ? "border-[#D4AF37] bg-[#D4AF37] text-black shadow-[0_6px_18px_rgba(212,175,55,0.35)]"
            : "border-neutral-300 bg-white/70 text-neutral-800 hover:border-[#D4AF37] hover:text-[#b8921f] dark:border-white/15 dark:bg-white/5 dark:text-neutral-200 dark:hover:text-[#D4AF37]"
        }`}
      >
        {Icon && <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />}
        <span>{label}</span>
      </button>
    );
  };

  const Divider = () => <span aria-hidden="true" className="mx-1 h-6 w-px shrink-0 bg-neutral-300 dark:bg-white/15" />;

  return (
    <nav
      dir={isFa ? "rtl" : "ltr"}
      aria-label={isFa ? "فیلتر محصولات" : "Product filters"}
      className="mx-auto my-6 w-full max-w-[1200px] px-4 md:my-10"
    >
      <div className="no-scrollbar -mx-4 flex snap-x items-center gap-2 overflow-x-auto px-4 py-1 md:mx-0 md:justify-center md:overflow-visible md:px-0">
        <Chip id="All" label={isFa ? "همه" : "All"} Icon={LayoutGrid} />
        <Divider />
        {BRANDS.map((b) => (
          <Chip key={b.id} id={b.id} label={isFa ? b.fa : b.id} Icon={b.icon} />
        ))}
        <Divider />
        {CATEGORIES.map((c) => (
          <Chip key={c.id} id={c.id} label={isFa ? c.fa : c.id} Icon={c.icon} />
        ))}
      </div>
      <style>{`.no-scrollbar{scrollbar-width:none}.no-scrollbar::-webkit-scrollbar{display:none}`}</style>
    </nav>
  );
};

export default FilterBar;
