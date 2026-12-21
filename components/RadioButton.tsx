"use client";

// The radio in the header (as on madlads.com): a red round button that plays and pauses one looping
// song. The player is made on the first click (so the file only downloads then, and never plays
// without a click), and it lives outside React, so the song keeps going from page to page even
// though each page renders its own header. The song lives in data/site.ts.
import { useEffect, useState } from "react";
import { radio } from "@/data/site";

let player: HTMLAudioElement | null = null;
const getPlayer = () => {
  if (!player) {
    player = new Audio(radio.src);
    player.loop = true;
  }
  return player;
};

export function RadioButton() {
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!player) return;
    const el = player;
    setPlaying(!el.paused);
    const on = () => setPlaying(true);
    const off = () => setPlaying(false);
    el.addEventListener("play", on);
    el.addEventListener("pause", off);
    return () => {
      el.removeEventListener("play", on);
      el.removeEventListener("pause", off);
    };
  }, []);

  const toggle = () => {
    const el = getPlayer();
    if (el.paused) {
      el.play().then(() => setPlaying(true), () => setPlaying(false));
    } else {
      el.pause();
      setPlaying(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={playing}
      aria-label={playing ? `Pause ${radio.title}` : `Play ${radio.title}`}
      title={playing ? `Pause: ${radio.title}` : `Play: ${radio.title}`}
      className="grid size-11 shrink-0 place-items-center rounded-full bg-red text-white transition hover:opacity-90 md:size-12"
    >
      {playing ? (
        // Equalizer bars while the song plays
        <span className="radio-bars flex h-4 items-end gap-[3px]" aria-hidden>
          <span />
          <span />
          <span />
        </span>
      ) : (
        // The speaker icon, as on madlads.com
        <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>
          <path d="M17 2H7c-1.1 0-2 .9-2 2v16c0 1.1.9 1.99 2 1.99L17 22c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2m-5 2c1.1 0 2 .9 2 2s-.9 2-2 2c-1.11 0-2-.9-2-2s.89-2 2-2m0 16c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5m0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3" />
        </svg>
      )}
    </button>
  );
}
