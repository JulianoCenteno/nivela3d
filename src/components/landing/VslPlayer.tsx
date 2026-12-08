"use client";

import { Play, RotateCcw, Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/**
 * Player de VSL estilo "smart player": começa sozinho sem som, com o aviso "Seu vídeo já começou / clique para ouvir";
 * ao clicar recomeça do início com som. Sem controles, sem download, sem avançar; barra de progresso
 * que anda rápido no começo e devagar no fim.
 */
export function VslPlayer({
  src,
  poster,
  label,
  rampa,
}: {
  src: string;
  poster: string;
  label: string;
  /** Acelera aos poucos: começa em 1x e chega a `ate` (ex.: 1.25) quando o vídeo atinge `seg` segundos. */
  rampa?: { ate: number; seg: number };
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);
  const [ended, setEnded] = useState(false);
  const [prog, setProg] = useState(0);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    v.preservesPitch = true; // acelera sem deixar a voz fina
    v.play().catch(() => setPaused(true));
    let raf = 0;
    const tick = () => {
      if (v.duration) {
        const p = Math.min(1, v.currentTime / v.duration);
        setProg(1 - Math.pow(1 - p, 2.2));
      }
      if (rampa) {
        const alvo = 1 + (rampa.ate - 1) * Math.min(1, v.currentTime / rampa.seg);
        if (Math.abs(v.playbackRate - alvo) > 0.01) v.playbackRate = alvo;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rampa?.ate, rampa?.seg]);

  const onClick = () => {
    const v = ref.current;
    if (!v) return;
    if (muted || ended) {
      v.currentTime = 0;
      v.muted = false;
      setMuted(false);
      setEnded(false);
      v.play().catch(() => {});
      return;
    }
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  return (
    <div
      className="relative cursor-pointer select-none overflow-hidden rounded-2xl bg-black shadow-[0_30px_80px_-30px_rgba(24,43,48,0.55)] ring-1 ring-black/10"
      onClick={onClick}
      onContextMenu={(e) => e.preventDefault()}
    >
      <video
        ref={ref}
        src={src}
        poster={poster}
        muted
        autoPlay
        playsInline
        preload="auto"
        disablePictureInPicture
        disableRemotePlayback
        controlsList="nodownload noplaybackrate noremoteplayback nofullscreen"
        onPlay={() => setPaused(false)}
        onPause={() => setPaused(true)}
        onEnded={() => setEnded(true)}
        className="pointer-events-none block aspect-video w-full"
        aria-label={label}
      />

      {muted && !ended && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/20">
          <div className="flex flex-col items-center gap-2 rounded-2xl bg-[#2F8F5B] px-6 py-4 text-center text-white shadow-[0_10px_30px_rgba(0,0,0,0.45)] sm:px-9 sm:py-6">
            <p className="text-sm font-extrabold sm:text-xl">Seu vídeo já começou</p>
            <Volume2 className="h-10 w-10 animate-pulse sm:h-14 sm:w-14" />
            <p className="text-sm font-extrabold sm:text-xl">Clique para ouvir</p>
          </div>
        </div>
      )}

      {!muted && paused && !ended && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/35">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#2F8F5B] text-white shadow-[0_10px_30px_rgba(0,0,0,0.45)] sm:h-24 sm:w-24">
            <Play size={40} fill="currentColor" className="ml-1" />
          </span>
        </div>
      )}

      {ended && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/55">
          <span className="flex items-center gap-2 rounded-full bg-[#2F8F5B] px-5 py-3 font-extrabold text-white">
            <RotateCcw size={20} /> Assistir de novo
          </span>
        </div>
      )}

      <div className="absolute inset-x-0 bottom-0 h-1.5 bg-white/15 sm:h-2">
        <div className="h-full bg-[#2F8F5B]" style={{ width: `${prog * 100}%` }} />
      </div>
    </div>
  );
}
