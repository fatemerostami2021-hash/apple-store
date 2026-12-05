// Every click on a link (header, footer, product cards, ...) opens the new page from the top.
// Back/forward buttons keep the browser's own scroll behaviour. Links with #anchor are left alone.
import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

export default function ScrollToTop() {
  const { pathname, key, hash } = useLocation();
  const type = useNavigationType();

  useEffect(() => {
    if (hash || type === "POP") return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname, key, hash, type]);

  return null;
}
