import { useState } from "react";

/**
 * Click-to-load YouTube player. Nothing is requested from YouTube until the
 * visitor presses play, so the page stays fast (and does not hang) on networks
 * where YouTube is slow or blocked.
 */
export default function YouTubeFacade({ videoId, title = "Video", className = "w-full h-full", label = "Play video" }) {
  const [active, setActive] = useState(false);
  if (!videoId) return null;
  if (active) {
    return (
      <iframe
        className={className}
        src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    );
  }
  return (
    <button
      type="button"
      onClick={() => setActive(true)}
      aria-label={`${label}: ${title}`}
      className={`${className} relative flex items-center justify-center bg-gradient-to-br from-neutral-900 to-black group`}
    >
      <span className="w-16 h-16 rounded-full bg-amber-500 text-black flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
      </span>
      <span className="absolute bottom-3 inset-x-4 text-xs text-white/70 line-clamp-1 text-center">{title}</span>
    </button>
  );
}
