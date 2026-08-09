import { longform } from "@/lib/data";
import YouTubeEmbed from "@/components/YouTubeEmbed";
import Reveal from "@/components/Reveal";

export default function PortfolioLongform() {
  return (
    <section id="portofolio-longform" className="border-b border-line bg-mist">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-24">
        <Reveal>
          <p className="timecode text-xs font-medium text-gold">
            04:12 — PORTOFOLIO / LONG-FORM
          </p>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <h2 className="max-w-lg font-display text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
              Video panjang, ritme tetap terjaga.
            </h2>
            <p className="max-w-xs text-[14px] leading-relaxed text-gray">
              Full video YouTube — pacing dijaga dari hook sampai outro.
            </p>
          </div>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {longform.map((v, i) => (
            <Reveal key={v.id} delay={(i % 3) * 90} y={18}>
              <YouTubeEmbed video={v} ratio="horizontal" />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
