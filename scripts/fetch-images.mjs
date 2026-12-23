// Downloads the outside pictures we keep a copy of, when they are missing:
//   - the big 1/1s shown on the site (data/art.ts): originals of ~5 MB, kept as 2048 px WebP in /public/art/originals
//   - the thumbnail of each meetup video (data/irl.ts), in /public/irl/videos, so nothing loads from YouTube until you press play
//   npm run data:images         (run it after adding a video or an original, and commit the new files)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const S3 = "https://madlads.s3.us-west-2.amazonaws.com";
const get = async (url) => {
  const res = await fetch(url, { signal: AbortSignal.timeout(50_000) });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return Buffer.from(await res.arrayBuffer());
};

mkdirSync("public/art/originals", { recursive: true });
mkdirSync("public/irl/videos", { recursive: true });

const art = [...readFileSync("data/art.ts", "utf8").matchAll(/\b(lad|honorary)\((\d+)\)/g)].map(([, kind, n]) => ({
  file: `public/art/originals/${kind}-${n}.webp`,
  load: async () => sharp(await get(`${S3}/${kind === "lad" ? "images" : "honoraries"}/${n}.png`)).resize({ width: 2048, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer(),
}));
const videos = [...readFileSync("data/irl.ts", "utf8").matchAll(/\{ id: "([\w-]{11})"/g)].map(([, id]) => ({
  file: `public/irl/videos/${id}.jpg`,
  load: () => get(`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`),
}));

const missing = [...art, ...videos].filter((x) => !existsSync(x.file));
const results = await Promise.allSettled(missing.map(async (x) => writeFileSync(x.file, await x.load())));
results.forEach((r, i) => console.log(r.status === "fulfilled" ? "saved " : "FAILED", missing[i].file, r.reason?.message ?? ""));
if (results.some((r) => r.status === "rejected")) process.exitCode = 1;
console.log(`${art.length} originals, ${videos.length} video thumbnails, ${missing.length} were missing.`);
