// Renders its children a moment AFTER the first screen is painted (when the browser is idle, or as soon as the
// visitor scrolls close to it). This keeps the first load light; the content is still in the page for everyone.
import { useEffect, useRef, useState } from "react";

export default function Defer({ children, minHeight = 600, idleTimeout = 1200, rootMargin = "800px" }) {
  const [ready, setReady] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (ready) return;
    const show = () => setReady(true);
    let idleId;
    const ric = window.requestIdleCallback;
    if (ric) idleId = ric(show, { timeout: idleTimeout });
    else idleId = setTimeout(show, 400);

    let io;
    if ("IntersectionObserver" in window && ref.current) {
      io = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && show(), { rootMargin });
      io.observe(ref.current);
    }
    return () => {
      if (ric && window.cancelIdleCallback) window.cancelIdleCallback(idleId);
      else clearTimeout(idleId);
      io && io.disconnect();
    };
  }, [ready, idleTimeout, rootMargin]);

  if (ready) return children;
  return <div ref={ref} style={{ minHeight }} aria-hidden="true" />;
}
