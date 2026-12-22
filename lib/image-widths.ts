// The image sizes our image server (/_next/image) makes, and a helper to ask it for one by hand.
// Any other width is refused (400), which shows as a broken image: `optimized` only accepts these.
//
// Few widths = few Vercel "transformations" (each source image x width x format counts against the free tier).
// Next picks the smallest width that fits, so 3 big steps plus 2 small ones cover every layout:
// 1200 is a full-width picture on most iPhones (390 pt x 3), 2048 is the full width of the original art.
export const DEVICE_WIDTHS = [640, 1200, 2048] as const;
export const SMALL_WIDTHS = [160, 320] as const;

export type ImageWidth = (typeof DEVICE_WIDTHS)[number] | (typeof SMALL_WIDTHS)[number];

/** The URL of an optimized image, for places next/image can't go (canvas, CSS backgrounds, the map). */
export const optimized = (src: string, width: ImageWidth, quality: 70 | 75 = 75) =>
  `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=${quality}`;
