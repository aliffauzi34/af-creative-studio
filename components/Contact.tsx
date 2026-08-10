"use client";

import { useState } from "react";
import { CONTACT_EMAIL, CONTACT_WHATSAPP, CONTACT_WHATSAPP_DISPLAY, LOCATION } from "@/lib/data";
import Reveal from "@/components/Reveal";

export default function Contact() {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard tidak tersedia — email tetap bisa diklik lewat mailto
    }
  };

  return (
    <section
      id="kontak"
      className="relative overflow-hidden border-b border-line bg-navy text-paper"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 -left-16 h-[360px] w-[360px] opacity-[0.06]"
        style={{
          background: "var(--gold)",
          clipPath: "polygon(50% 0, 100% 100%, 0 100%)",
        }}
      />
      <div className="relative mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
        <Reveal>
          <p className="timecode text-xs font-medium text-gold">
            06:30 — MULAI PROJECT
          </p>
          <h2 className="mt-4 max-w-xl font-display text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
            Ada footage yang nunggu buat di-cut?
          </h2>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-paper/70">
            Kirim brief dan raw footage-nya, AF Creative Studio bantu ubah jadi
            konten yang enak ditonton dari awal sampai akhir.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <a
              href={`https://wa.me/${CONTACT_WHATSAPP}?text=${encodeURIComponent(
                "Halo AF Creative Studio, saya mau tanya-tanya soal jasa editing video."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="focus-ring flex items-center gap-2 rounded-sm bg-gold px-6 py-3 text-sm font-semibold text-navy-ink transition duration-300 hover:-translate-y-0.5 hover:brightness-95"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-navy-ink" aria-hidden>
                <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.33 4.95L2 22l5.29-1.39a9.9 9.9 0 0 0 4.75 1.21h.01c5.46 0 9.9-4.45 9.9-9.91S17.5 2 12.04 2Zm5.8 14.19c-.24.68-1.4 1.32-1.94 1.4-.5.08-1.12.11-1.81-.11-.42-.13-.95-.31-1.64-.6-2.89-1.25-4.78-4.16-4.92-4.35-.14-.19-1.18-1.57-1.18-3 0-1.42.75-2.12 1.02-2.41.27-.29.58-.36.78-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.83 2 .9 2.14.07.15.11.32.02.51-.09.19-.14.31-.27.48-.14.17-.29.37-.42.5-.14.14-.28.29-.12.57.16.28.72 1.19 1.55 1.93 1.06.95 1.96 1.24 2.24 1.38.28.14.44.12.61-.07.17-.19.71-.83.9-1.11.19-.28.38-.24.63-.14.26.1 1.65.78 1.94.92.28.14.47.21.54.33.07.12.07.68-.17 1.36Z" />
              </svg>
              WhatsApp
            </a>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="focus-ring rounded-sm border border-paper/25 px-6 py-3 text-sm font-semibold text-paper transition duration-300 hover:-translate-y-0.5 hover:border-paper/50"
            >
              Kirim Email
            </a>
            <button
              type="button"
              onClick={copyEmail}
              className="focus-ring timecode rounded-sm border border-paper/25 px-5 py-3 text-[13px] text-paper/85 transition duration-300 hover:-translate-y-0.5 hover:border-paper/50"
            >
              {copied ? "Disalin ✓" : CONTACT_EMAIL}
            </button>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-paper/60">
            <span className="flex items-center gap-1.5">
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-paper/50" aria-hidden>
                <path d="M12 2C7.86 2 4.5 5.36 4.5 9.5c0 5.25 6.16 11.34 6.42 11.6a1.5 1.5 0 0 0 2.16 0c.26-.26 6.42-6.35 6.42-11.6C19.5 5.36 16.14 2 12 2Zm0 10.5A3 3 0 1 1 12 6.5a3 3 0 0 1 0 6Z" />
              </svg>
              {LOCATION}
            </span>
            <span className="timecode">{CONTACT_WHATSAPP_DISPLAY}</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
