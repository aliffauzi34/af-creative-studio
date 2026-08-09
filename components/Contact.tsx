"use client";

import { useState } from "react";
import { CONTACT_EMAIL } from "@/lib/data";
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
              href={`mailto:${CONTACT_EMAIL}`}
              className="focus-ring rounded-sm bg-gold px-6 py-3 text-sm font-semibold text-navy-ink transition duration-300 hover:-translate-y-0.5 hover:brightness-95"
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
        </Reveal>
      </div>
    </section>
  );
}
