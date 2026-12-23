// Full Mad Lads collection: loading, decoding and image URLs.
// Data: /public/data/madlads.json, generated from the official madlads.com gallery metadata
// (+ the S3 metadata of the later 1/1s #9968–9971). Format:
//   traits: [{ name, values[] }]         — trait order is fixed
//   lads:   [[id, valueIndex per trait]]  — -1 when the Lad doesn't have that trait

export type Trait = { name: string; values: string[] };

/** The "Type" values of the 1/1s. */
export const ONE_OF_ONE_TYPES = ["King", "Oracle", "Glitch", "Mother", "Cowgirl"];
export type Collection = { traits: Trait[]; lads: number[][] };

let cache: Promise<Collection> | null = null;

export function loadCollection(): Promise<Collection> {
  cache ??= fetch("/data/madlads.json").then((r) => {
    if (!r.ok) throw new Error(`Could not load MAD LADS data (${r.status})`);
    return r.json() as Promise<Collection>;
  });
  return cache;
}

const S3 = "https://madlads.s3.us-west-2.amazonaws.com/images";

/** Full-resolution original (2048×2560 PNG, ~5 MB). */
export const originalImage = (id: number) => `${S3}/${id}.png`;

/** The original for a canvas: use it with crossOrigin = "anonymous". S3 allows that, Tensor doesn't. The "?canvas"
 * keeps it apart from a copy the browser may have cached without that permission, which a canvas would refuse. */
export const canvasImage = (id: number) => `${originalImage(id)}?canvas`;

// Tensor's image CDN only makes these two sizes: any other one is an error 503.
const tensor = (id: number, size: "400x400" | "600x600") =>
  `https://prod-image-cdn.tensor.trade/images/slug=bd366797-5599-417a-be03-1e43a7e3fb90/${size}/freeze=false/${encodeURIComponent(originalImage(id))}`;

/** 400×500 thumbnail (~100 KB). Ready to use: give next/image `unoptimized`. */
export const thumbImage = (id: number) => tensor(id, "400x400");

/** 600×750 picture (~230 KB). The first request for a LAD takes about 6 seconds, so show it over the thumbnail. */
export const largeImage = (id: number) => tensor(id, "600x600");
