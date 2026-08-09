"use client";

import { useState } from "react";
import type { Video } from "@/lib/data";

export default function YouTubeEmbed({
  video,
  ratio,
}: {
  video: Video;
  ratio: "vertical" | "horizontal";
}) {
  const [playing, setPlaying] = useState(false);
  const aspect = ratio === "vertical" ? "aspect-[9/16]" : "aspect-video";

  return (
    <div className="group">
      <div
        className={`relative w-full ${aspect} overflow-hidden bg-navy-ink rounded-sm`}
      >
        {playing ? (
          <iframe
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube.com/embed/${video.id}?autoplay=1&rel=0`}
            title={video.title}
            allow="accelerate-compute; autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Putar ${video.title}`}
            className="focus-ring absolute inset-0 h-full w-full cursor-pointer"
          >
            <img
              src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`}
              alt={video.title}
              loading="lazy"
              className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
            />
            <span className="absolute inset-0 bg-navy-ink/10 transition group-hover:bg-navy-ink/25" />
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-paper/90 shadow-lg transition group-hover:scale-110">
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5 translate-x-[1px] fill-navy"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            </span>
          </button>
        )}
      </div>
      <div className="mt-2.5 flex items-baseline justify-between gap-2">
        <p className="text-sm font-medium text-navy">{video.title}</p>
        <span className="timecode shrink-0 text-[10px] uppercase text-gray">
          {video.tag}
        </span>
      </div>
    </div>
  );
}
