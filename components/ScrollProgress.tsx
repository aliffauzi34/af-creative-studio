"use client";

import { useEffect, useState } from "react";

const TOTAL_SECONDS = 400; // 06:40 — durasi "timeline" halaman ini

function formatTime(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const s = Math.floor(totalSeconds % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function ScrollProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - doc.clientHeight;
      const pct = scrollable > 0 ? doc.scrollTop / scrollable : 0;
      setProgress(Math.min(1, Math.max(0, pct)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const current = formatTime(progress * TOTAL_SECONDS);
  const total = formatTime(TOTAL_SECONDS);

  return (
    <div className="fixed top-0 left-0 right-0 z-50 pointer-events-none">
      <div className="h-[3px] w-full bg-line/70 relative">
        <div
          className="h-full bg-gold relative transition-[width] duration-150 ease-out"
          style={{ width: `${progress * 100}%` }}
        >
          <span className="playhead-dot absolute right-0 top-1/2 h-2.5 w-2.5 -translate-y-1/2 translate-x-1/2 rounded-full bg-gold shadow-[0_0_0_3px_rgba(255,255,255,0.9)]" />
        </div>
      </div>
      <div className="hidden sm:block absolute top-2 right-4 timecode text-[11px] text-navy/60 bg-paper/80 backdrop-blur px-1.5 py-0.5 rounded">
        {current} / {total}
      </div>
    </div>
  );
}
