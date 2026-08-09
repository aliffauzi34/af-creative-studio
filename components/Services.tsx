import { services } from "@/lib/data";
import Reveal from "@/components/Reveal";

export default function Services() {
  return (
    <section id="layanan" className="border-b border-line bg-mist">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-24">
        <Reveal>
          <p className="timecode text-xs font-medium text-gold">
            01:15 — LAYANAN
          </p>
          <h2 className="mt-4 max-w-lg font-display text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
            Empat track, satu hasil akhir yang rapi.
          </h2>
          <p className="mt-3 max-w-md text-[15px] leading-relaxed text-gray">
            Disusun kayak timeline di editor — visual di V1/V2, audio &amp;
            finishing di A1/A2.
          </p>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-sm border border-line bg-line sm:grid-cols-2">
          {services.map((s, i) => (
            <Reveal key={s.track} delay={i * 90}>
              <div className="card-lift relative h-full bg-paper p-7 sm:p-8">
                <span className="timecode inline-block rounded-sm bg-navy px-2 py-1 text-[11px] font-medium text-gold">
                  {s.track}
                </span>
                <h3 className="mt-5 font-display text-xl font-bold text-navy">
                  {s.name}
                </h3>
                <p className="mt-2.5 text-[14.5px] leading-relaxed text-gray">
                  {s.desc}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
