import Image from "next/image";
import { LOCATION } from "@/lib/data";

export default function Footer() {
  return (
    <footer className="bg-navy-ink text-paper/60">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-5 py-8 sm:flex-row sm:justify-between sm:px-8">
        <div className="flex items-center gap-2">
          <Image
            src="/logo.png"
            alt="AF Creative Studio"
            width={26}
            height={15}
            className="h-3.5 w-auto opacity-80"
          />
          <span className="text-[12.5px]">AF Creative Studio</span>
          <span className="hidden text-paper/30 sm:inline">•</span>
          <span className="hidden text-[12.5px] sm:inline">{LOCATION}</span>
        </div>
        <p className="timecode text-[11px]">
          © {new Date().getFullYear()} — Video Editing Studio
        </p>
      </div>
    </footer>
  );
}
