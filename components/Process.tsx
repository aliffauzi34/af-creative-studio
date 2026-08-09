import { process } from "@/lib/data";
import Reveal from "@/components/Reveal";

export default function Process() {
  return (
    <section id="proses" className="border-b border-line">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-24">
        <Reveal>
          <p className="timecode text-xs font-medium text-gold">
            05:45 — ALUR KERJA
          </p>
          <h2 className="mt-4 max-w-lg font-display text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
            Dari pesan paket sampai file final dikirim.
          </h2>
        </Reveal>

        <div role="list" className="mt-12 max-w-2xl">
          {process.map((p, i) => (
            <Reveal key={p.step} delay={i * 90} y={14} className="block">
              <div role="listitem" className="flex gap-5">
                <div className="flex flex-col items-center">
                  <span className="timecode flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy text-[12px] font-medium text-gold">
                    {p.step}
                  </span>
                  {i < process.length - 1 && (
                    <span className="my-1 w-px flex-1 bg-line" />
                  )}
                </div>
                <div className={i < process.length - 1 ? "pb-9" : ""}>
                  <h3 className="pt-1.5 font-display text-lg font-bold text-navy">
                    {p.title}
                  </h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-gray">
                    {p.desc}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
