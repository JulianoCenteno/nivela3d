"use client";

import { Play } from "lucide-react";
import { useRef, useState } from "react";

/** Player da VSL: capa com botão grande de play; ao clicar, toca com som e mostra os controles. */
export function VslPlayer({ src, poster, label, cta }: { src: string; poster: string; label: string; cta: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  const start = () => {
    setStarted(true);
    ref.current?.play().catch(() => {});
  };

  return (
    <div className="relative overflow-hidden rounded-2xl bg-black shadow-[0_30px_80px_-30px_rgba(24,43,48,0.55)] ring-1 ring-black/10">
      <video
        ref={ref}
        src={src}
        poster={poster}
        controls={started}
        playsInline
        preload="metadata"
        className="block aspect-video w-full"
        aria-label={label}
      />
      {!started && (
        <button
          type="button"
          onClick={start}
          className="group absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/25 text-white transition hover:bg-black/15"
          aria-label={cta}
        >
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#2F8F5B] shadow-[0_10px_30px_rgba(0,0,0,0.45)] transition group-hover:scale-105 sm:h-24 sm:w-24">
            <Play size={40} fill="currentColor" className="ml-1" />
          </span>
          <span className="rounded-full bg-black/60 px-4 py-1.5 text-sm font-bold sm:text-base">{cta}</span>
        </button>
      )}
    </div>
  );
}
