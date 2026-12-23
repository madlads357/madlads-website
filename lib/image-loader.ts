"use client";

// Where every picture comes from. We don't use Vercel's image optimizer: its free monthly quota ran out in
// December 2026 and most pictures of the site stopped loading (error 402).
//   - our own pictures (/public): scripts/build-images.mjs makes WebP copies in /public/img at each build
//   - Mad News covers: Substack's image server resizes them
//   - LADS: ready-made sizes from Tensor, see lib/madlads.ts (used with `unoptimized`)
// next/image calls the default export for each width it needs (next.config.ts, `loaderFile`).
import widths from "./image-widths.json";

const WIDTHS = [...widths.small, ...widths.device];
const SUBSTACK = "https://substackcdn.com/image/fetch/";

/** The URL of a picture at (at least) this width. Also for places next/image can't go, like the LADS trail. */
export function imageUrl(src: string, width: number) {
  const w = WIDTHS.find((x) => x >= width) ?? WIDTHS[WIDTHS.length - 1];
  if (src.startsWith("/")) return `/img/${w}${src}.webp`;
  if (src.startsWith(SUBSTACK)) {
    const original = src.slice(src.lastIndexOf("/") + 1); // the last part is the original's address, encoded
    if (original.startsWith("https%3A")) return `${SUBSTACK}w_${w},c_limit,f_webp,q_auto:good/${original}`;
  }
  return src;
}

export default function imageLoader({ src, width }: { src: string; width: number }) {
  return imageUrl(src, width);
}
