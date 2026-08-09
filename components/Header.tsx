import Image from "next/image";
import { CONTACT_EMAIL } from "@/lib/data";

const links = [
  { href: "#layanan", label: "Layanan" },
  { href: "#portofolio-shorts", label: "Portofolio" },
  { href: "#harga", label: "Harga" },
  { href: "#proses", label: "Proses" },
];

export default function Header() {
  return (
    <header className="sticky top-[3px] z-40 border-b border-line bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5 sm:px-8">
        <a href="#top" className="flex items-center gap-2.5 focus-ring rounded">
          <Image
            src="/logo.png"
            alt="AF Creative Studio"
            width={34}
            height={20}
            className="h-[19px] w-auto"
            priority
          />
          <span className="font-display text-[15px] font-extrabold tracking-tight text-navy">
            AF CREATIVE STUDIO
          </span>
        </a>

        <nav className="hidden items-center gap-7 md:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="focus-ring link-underline rounded text-[13.5px] font-medium text-navy/70 transition hover:text-navy"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="focus-ring rounded-sm bg-navy px-4 py-2 text-[13px] font-semibold text-paper transition hover:bg-navy-ink"
        >
          Diskusi Project
        </a>
      </div>
    </header>
  );
}
