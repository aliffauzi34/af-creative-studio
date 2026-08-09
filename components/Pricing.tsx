import { CONTACT_EMAIL, pricing } from "@/lib/data";
import Reveal from "@/components/Reveal";

export default function Pricing() {
  return (
    <section id="harga" className="border-b border-line bg-mist">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-24">
        <Reveal>
          <p className="timecode text-xs font-medium text-gold">
            05:00 — HARGA
          </p>
          <h2 className="mt-4 max-w-lg font-display text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
            Pricing yang jelas, dari awal.
          </h2>
          <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-gray">
            Tarif dihitung per menit durasi hasil akhir — berlaku sama buat
            konten Shorts maupun Long-form (minimum 1 menit).
          </p>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {pricing.map((p, i) => (
            <Reveal key={p.tag} delay={i * 110} className="h-full">
            <div
              className={`card-lift relative flex h-full flex-col rounded-sm border p-7 sm:p-8 ${
                p.highlight
                  ? "border-navy bg-navy text-paper shadow-[0_8px_30px_-12px_rgba(21,32,63,0.4)] lg:-translate-y-2"
                  : "border-line bg-paper text-navy"
              }`}
            >
              {p.highlight && (
                <span className="timecode absolute -top-3 left-7 rounded-full bg-gold px-2.5 py-1 text-[10px] font-semibold text-navy-ink">
                  PALING SERING DIPILIH
                </span>
              )}

              <span
                className={`timecode text-[11px] ${
                  p.highlight ? "text-gold" : "text-gray"
                }`}
              >
                {p.tag}
              </span>

              <h3 className="mt-3 font-display text-xl font-bold">
                {p.name}
              </h3>

              <div className="mt-4 flex items-baseline gap-1.5">
                <span className="font-display text-3xl font-extrabold">
                  {p.price}
                </span>
                <span
                  className={`timecode text-[12px] ${
                    p.highlight ? "text-paper/60" : "text-gray"
                  }`}
                >
                  {p.unit}
                </span>
              </div>

              <p
                className={`mt-4 text-[13.5px] leading-relaxed ${
                  p.highlight ? "text-paper/75" : "text-gray"
                }`}
              >
                {p.desc}
              </p>

              <ul className="mt-6 flex flex-1 flex-col gap-2.5">
                {p.includes.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[13.5px]">
                    <svg
                      viewBox="0 0 20 20"
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        p.highlight ? "text-gold" : "text-navy"
                      }`}
                      fill="none"
                    >
                      <path
                        d="M4 10.5l3.5 3.5L16 5.5"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span className={p.highlight ? "text-paper/90" : "text-navy/80"}>
                      {item}
                    </span>
                  </li>
                ))}
              </ul>

              <a
                href={`mailto:${CONTACT_EMAIL}?subject=Tanya ${encodeURIComponent(p.name)}`}
                className={`focus-ring mt-7 rounded-sm px-5 py-2.5 text-center text-[13px] font-semibold transition ${
                  p.highlight
                    ? "bg-gold text-navy-ink hover:brightness-95"
                    : "border border-navy/15 text-navy hover:border-navy/40"
                }`}
              >
                Pilih {p.name}
              </a>
            </div>
            </Reveal>
          ))}
        </div>

        <p className="mt-8 max-w-lg text-[13px] leading-relaxed text-gray">
          Estimasi pengerjaan <span className="font-medium text-navy">3 hari kerja per video</span> (bisa lebih cepat tergantung antrian). Harga di atas estimasi awal — final quote menyesuaikan brief &
          kompleksitas project.{" "}
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="focus-ring rounded font-medium text-navy underline underline-offset-2"
          >
            Chat dulu
          </a>{" "}
          buat detail lengkap.
        </p>
      </div>
    </section>
  );
}
