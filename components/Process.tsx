import { process } from "@/lib/data";

export default function Process() {
  return (
    <section id="proses" className="border-b border-line">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-24">
        <p className="timecode text-xs font-medium text-gold">
          05:30 — CARA KERJA
        </p>
        <h2 className="mt-4 max-w-lg font-display text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
          Proses kerja sama, dari brief sampai final.
        </h2>

        <ol className="mt-12 grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {process.map((p, i) => (
            <li key={p.step} className="relative pl-0">
              <div className="flex items-baseline gap-3">
                <span className="font-display text-3xl font-extrabold text-line">
                  {p.step}
                </span>
                {i < process.length - 1 && (
                  <span className="hidden h-px flex-1 bg-line lg:block" />
                )}
              </div>
              <h3 className="mt-3 font-display text-lg font-bold text-navy">
                {p.title}
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-gray">
                {p.desc}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
