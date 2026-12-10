"use client";

import { useEffect, useState } from "react";

const TOTAL_SECONDS = 240; // 04:00 editorial timecode track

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
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 right-0 top-0 z-50"
    >
      <div className="relative h-[3px] w-full bg-border/80">
        <div
          className="relative h-full bg-accent transition-[width] duration-150 ease-out"
          style={{ width: `${progress * 100}%` }}
        >
          <span className="absolute right-0 top-1/2 h-2 w-2 -translate-y-1/2 translate-x-1/2 rounded-full bg-accent ring-2 ring-background" />
        </div>
      </div>
      <div className="timecode absolute right-4 top-2 hidden rounded bg-background/85 px-1.5 py-0.5 text-[10px] text-foreground/60 backdrop-blur sm:block">
        {current} / {total}
      </div>
    </div>
  );
}
