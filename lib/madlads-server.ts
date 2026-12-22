// The Mad Lads collection on the server: read once from public/data/madlads.json (the same file the
// browser loads), with how many Lads share each trait value. Used by the Lad pages and share links.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Collection } from "@/lib/madlads";
import mints from "@/data/mints.json"; // made by scripts/build-mints.mjs; only the server reads it

type Indexed = Collection & {
  byId: Map<number, number[]>;
  counts: number[][]; // counts[trait][value] = how many Lads have it
};

let cache: Indexed | null = null;

export function collection(): Indexed {
  if (cache) return cache;
  const c = JSON.parse(readFileSync(join(process.cwd(), "public/data/madlads.json"), "utf8")) as Collection;
  const counts = c.traits.map((t) => new Array<number>(t.values.length).fill(0));
  for (const l of c.lads) c.traits.forEach((_, ti) => l[ti + 1] >= 0 && counts[ti][l[ti + 1]]++);
  cache = { ...c, byId: new Map(c.lads.map((l) => [l[0], l])), counts };
  return cache;
}

/** A Lad's on-chain address, or null for the few that are not in the on-chain collection. */
export const mintOf = (id: number): string | null => (mints as (string | null)[])[id - 1] ?? null;

// Lads that share this one's rarest trait (among traits at least `n` others have): the "same style" row on
// a Lad's page. The next numbers after it, going round, so each page links to different ones.
export function similarLads(id: number, n = 6) {
  const c = collection();
  const trait = ladTraits(id)
    ?.filter((t) => t.count > n && t.name !== "Type" && t.name !== "Gender") // "same gender" says nothing: the 1/1s get no row
    .sort((a, b) => a.count - b.count)[0];
  if (!trait) return null;
  const ti = c.traits.findIndex((t) => t.name === trait.name);
  const vi = c.traits[ti].values.indexOf(trait.value);
  const same = c.lads.filter((l) => l[ti + 1] === vi && l[0] !== id).map((l) => l[0]).sort((a, b) => a - b);
  const from = same.findIndex((x) => x > id);
  const start = from < 0 ? 0 : from;
  return { ...trait, ids: [...same.slice(start), ...same.slice(0, start)].slice(0, n) };
}

// One Lad's traits, in collection order, with how rare each value is.
export function ladTraits(id: number) {
  const c = collection();
  const lad = c.byId.get(id);
  if (!lad) return null;
  return c.traits
    .map((t, ti) => {
      const vi = lad[ti + 1];
      if (vi < 0) return null;
      const count = c.counts[ti][vi];
      return { name: t.name, value: t.values[vi], count, share: count / c.lads.length };
    })
    .filter((t): t is { name: string; value: string; count: number; share: number } => t !== null);
}
