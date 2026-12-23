// Makes the WebP copies of our own pictures: /public/lads/1846.jpg → /public/img/{width}/lads/1846.jpg.webp
// Runs by itself before `npm run dev` and `npm run build`; pictures that didn't change are skipped.
// The widths are in lib/image-widths.json, the URLs are built in lib/image-loader.ts. /public/img is not in git.
import { mkdir, readFile, readdir, rename, stat, writeFile } from "node:fs/promises";
import { availableParallelism } from "node:os";
import { dirname, join } from "node:path";
import sharp from "sharp";

const { small, device } = JSON.parse(await readFile("lib/image-widths.json", "utf8"));
const WIDTHS = [...small, ...device];
const mtime = (f) => stat(f).then((s) => s.mtimeMs, () => 0);
const start = Date.now();

const files = (await readdir("public", { recursive: true }))
  .map((f) => f.replaceAll("\\", "/"))
  .filter((f) => /\.(jpe?g|png|webp)$/i.test(f) && !f.startsWith("img/"));

let made = 0;
async function convert(file) {
  const src = join("public", file);
  const out = (w) => join("public/img", String(w), `${file}.webp`);
  const at = await mtime(src);
  const todo = [];
  for (const w of WIDTHS) if ((await mtime(out(w))) <= at) todo.push(w);
  if (!todo.length) return;

  const { width, format, pages = 1 } = await sharp(src).metadata();
  const save = async (w, write) => {
    await mkdir(dirname(out(w)), { recursive: true });
    await write(`${out(w)}.tmp`); // then renamed: an interrupted run never leaves half a picture
    await rename(`${out(w)}.tmp`, out(w));
    made++;
  };
  let full = null; // never enlarged: every width above the original's gets the same full-size file
  for (const w of todo) {
    if (pages > 1 || (w >= width && format === "webp")) await save(w, async (f) => writeFile(f, await readFile(src))); // animated, or already a WebP (copyFile would keep the old date)
    else if (w >= width) {
      full ??= await sharp(src).rotate().webp({ quality: 75 }).toBuffer();
      await save(w, (f) => writeFile(f, full));
    } else await save(w, (f) => sharp(src).rotate().resize({ width: w }).webp({ quality: 75 }).toFile(f));
  }
}

sharp.concurrency(1); // one thread per picture, several pictures at once
const queue = [...files];
await Promise.all(
  Array.from({ length: Math.min(4, availableParallelism()) }, async () => {
    for (let f; (f = queue.shift()); ) await convert(f);
  }),
);
console.log(`Images: ${files.length} pictures, ${made} copies made in ${((Date.now() - start) / 1000).toFixed(1)} s`);
