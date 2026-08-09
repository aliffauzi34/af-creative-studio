import { CONTACT_EMAIL } from "@/lib/data";

const tags = ["Short-Form", "Long-Form", "Faceless Content", "Voice Over Sync"];

export default function Hero() {
  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-line"
    >
      {/* watermark segitiga — gema bentuk logo, samar di background */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-20 h-[420px] w-[420px] opacity-[0.04] sm:h-[560px] sm:w-[560px]"
        style={{
          background: "var(--navy)",
          clipPath: "polygon(50% 0, 100% 100%, 0 100%)",
        }}
      />

      <div className="relative mx-auto max-w-6xl px-5 pb-20 pt-14 sm:px-8 sm:pt-20 lg:pb-28 lg:pt-24">
        <p className="timecode text-xs font-medium text-gold">
          00:00 — AF CREATIVE STUDIO
        </p>

        <h1 className="mt-5 max-w-3xl font-display text-[2.5rem] font-extrabold leading-[1.05] tracking-tight text-navy sm:text-[3.4rem] lg:text-[4rem]">
          Video yang{" "}
          <span className="relative whitespace-nowrap">
            ditonton
            <svg
              aria-hidden
              viewBox="0 0 200 12"
              className="absolute -bottom-1 left-0 h-2.5 w-full text-gold"
              preserveAspectRatio="none"
            >
              <path
                d="M1 9C40 3 140 3 199 9"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
                strokeLinecap="round"
              />
            </svg>
          </span>{" "}
          sampai detik terakhir.
        </h1>

        <p className="mt-6 max-w-xl text-[15.5px] leading-relaxed text-gray sm:text-base">
          AF Creative Studio bantu creator ubah raw footage jadi konten yang
          rapi, ritmis, dan enak diikuti — fokus di konten{" "}
          <span className="font-medium text-navy">faceless</span>, tapi tetap
          jago handle segala jenis format.
        </p>

        <div className="mt-9 flex flex-wrap items-center gap-3">
          <a
            href="#portofolio-shorts"
            className="focus-ring rounded-sm bg-navy px-6 py-3 text-sm font-semibold text-paper transition hover:bg-navy-ink"
          >
            Lihat Portofolio
          </a>
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="focus-ring rounded-sm border border-navy/15 px-6 py-3 text-sm font-semibold text-navy transition hover:border-navy/40"
          >
            Diskusi Project
          </a>
        </div>

        <div className="mt-12 flex flex-wrap gap-2">
          {tags.map((t) => (
            <span
              key={t}
              className="timecode rounded-full border border-line px-3 py-1 text-[11px] text-navy/60"
            >
              {t}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
