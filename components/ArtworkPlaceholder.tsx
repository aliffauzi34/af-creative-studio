export default function ArtworkPlaceholder({
  label,
  title,
  subtitle,
  aspect = "square",
  logoUrl = "/logo.png",
}: {
  label?: string;
  title?: string;
  subtitle?: string;
  aspect?: "square" | "portrait" | "wide";
  logoUrl?: string;
}) {
  const aspectClass =
    aspect === "portrait"
      ? "aspect-[4/5]"
      : aspect === "wide"
        ? "aspect-[16/10]"
        : "aspect-square";

  return (
    <div
      className={`relative flex ${aspectClass} w-full flex-col justify-between overflow-hidden border border-border bg-muted p-5 text-foreground`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 opacity-[0.05]"
        style={{
          background: "var(--primary)",
          clipPath: "polygon(50% 0, 100% 100%, 0 100%)",
        }}
      />
      <div className="relative flex items-center justify-between">
        <span className="timecode text-[10px] uppercase text-secondary">
          {label || "AF CATALOG"}
        </span>
        <span className="h-2 w-2 rounded-full bg-accent" />
      </div>

      <div className="relative my-auto flex flex-col items-start gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logoUrl || "/logo.png"}
          alt=""
          className="h-5 w-auto opacity-80"
        />
        {title && (
          <p className="font-display text-lg font-bold leading-tight tracking-tight text-foreground">
            {title}
          </p>
        )}
      </div>

      <div className="relative flex items-center justify-between border-t border-border pt-2.5">
        <span className="timecode text-[10px] uppercase text-secondary">
          {subtitle || "AF CREATIVE STUDIO"}
        </span>
        <span className="timecode text-[10px] text-secondary">MASTER</span>
      </div>
    </div>
  );
}
