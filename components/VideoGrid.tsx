"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import type { IrlVideo } from "@/data/irl";
import { useDialogFocus } from "@/lib/useDialogFocus";
import { CloseIcon } from "./Icons";

// "Lite" YouTube: only the thumbnail (our own copy: npm run data:images) loads with the page; the player (and YouTube's
// ~1 MB of scripts) loads in a lightbox when someone actually presses play.
// Phones: one row to swipe (like the photo reel above it), instead of 8 videos stacked. Grid from sm up.
export function VideoGrid({ videos }: { videos: IrlVideo[] }) {
  const [playing, setPlaying] = useState<IrlVideo | null>(null);
  const close = useCallback(() => setPlaying(null), []);

  return (
    <>
      <ul className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-4">
        {videos.map((v, i) => (
          <li key={v.id} className="w-[78vw] shrink-0 snap-start sm:reveal sm:w-auto" style={{ "--i": i % 4 } as CSSProperties}>
            <button type="button" onClick={() => setPlaying(v)} className="group flex w-full flex-col gap-3 text-left" aria-label={`Play video: ${v.title}, ${v.where}`}>
              <span className="relative block aspect-video overflow-hidden rounded-xl bg-night ring-1 ring-white/10">
                <Image
                  src={`/irl/videos/${v.id}.jpg`}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 78vw"
                  className="object-cover opacity-85 transition-all duration-500 group-hover:scale-105 group-hover:opacity-100"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <span className="absolute inset-0 m-auto grid size-14 place-items-center rounded-full bg-white/90 text-night shadow-lg backdrop-blur transition-transform duration-300 group-hover:scale-110">
                  <svg viewBox="0 0 24 24" className="ml-0.5 size-6" fill="currentColor" aria-hidden>
                    <path d="M8 5.5v13l11-6.5z" />
                  </svg>
                </span>
                <span className="absolute bottom-3 left-3 rounded-full bg-black/55 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">{v.where}</span>
              </span>
              <span className="font-semibold leading-snug text-white group-hover:text-red">{v.title}</span>
            </button>
          </li>
        ))}
      </ul>

      {playing && <VideoDialog video={playing} onClose={close} />}
    </>
  );
}

function VideoDialog({ video, onClose }: { video: IrlVideo; onClose: () => void }) {
  const dialog = useRef<HTMLDivElement>(null);
  useDialogFocus(dialog);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    window.__lenis?.stop();
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      window.__lenis?.start();
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div ref={dialog} className="fixed inset-0 z-[90] grid place-items-center p-4" role="dialog" aria-modal="true" aria-label={video.title} data-lenis-prevent>
      <button type="button" className="absolute inset-0 bg-black/85 backdrop-blur-sm" aria-label="Close video" onClick={onClose} />
      <div className="relative w-full max-w-5xl animate-[pop_200ms_ease-out]">
        <div className="mb-3 flex items-center justify-between gap-4 text-white">
          <p className="font-semibold">
            {video.title} <span className="text-white/60">· {video.where}</span>
          </p>
          <button type="button" onClick={onClose} aria-label="Close video" data-autofocus className="grid size-10 place-items-center rounded-full bg-white/10 hover:bg-white/20">
            <CloseIcon className="size-5" />
          </button>
        </div>
        <div className="aspect-video overflow-hidden rounded-xl bg-black">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0&modestbranding=1`}
            title={video.title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            className="h-full w-full"
          />
        </div>
      </div>
    </div>
  );
}
