import { shorts } from "@/lib/data";
import YouTubeEmbed from "@/components/YouTubeEmbed";

export default function PortfolioShorts() {
  return (
    <section id="portofolio-shorts" className="border-b border-line">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-24">
        <p className="timecode text-xs font-medium text-gold">
          02:40 — PORTOFOLIO / SHORT-FORM
        </p>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <h2 className="max-w-lg font-display text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
            Konten pendek, retensi panjang.
          </h2>
          <p className="max-w-xs text-[14px] leading-relaxed text-gray">
            Shorts &amp; Reels yang dipotong buat nahan penonton dari detik
            pertama.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6">
          {shorts.map((v) => (
            <YouTubeEmbed key={v.id} video={v} ratio="vertical" />
          ))}
        </div>
      </div>
    </section>
  );
}
