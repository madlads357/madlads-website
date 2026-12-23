// Rebuilds data/mints.json: the on-chain address (mint) of every Mad Lad, read from the verified collection
// with Helius. The Lad pages use it for their Magic Eden, Tensor and OpenSea links. Addresses never change, so this
// only has to run again if new Lads are added.
//   npm run data:mints          (needs HELIUS_API_KEY, in the environment or .env.local)
//
// Output: an array where position 0 is Lad #1. null = not in the on-chain collection (#1525, #9132, #9970).
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const COLLECTION = "J1S9H3QjnRtBbbuD4HjPV6RpRhwuk4zKbxsnCHuTgh9w"; // Mad Lads verified collection, as in lib/helius.ts
const TOTAL = 9971;

if (existsSync(".env.local")) process.loadEnvFile(".env.local"); // never overrides what is already set
const key = process.env.HELIUS_API_KEY;
if (!key) {
  console.error("HELIUS_API_KEY is not set (in the environment or .env.local).");
  process.exit(1);
}

const mints = new Array(TOTAL).fill(null);
for (let page = 1; ; page++) {
  const res = await fetch(`https://mainnet.helius-rpc.com/?api-key=${key}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: "mints", method: "getAssetsByGroup", params: { groupKey: "collection", groupValue: COLLECTION, page, limit: 1000 } }),
    signal: AbortSignal.timeout(20_000),
  });
  const { result, error } = await res.json();
  if (!result) throw new Error(error?.message ?? `Helius ${res.status}`);
  for (const a of result.items) {
    const id = Number(a.content?.metadata?.name?.match(/#\s?(\d{1,5})\b/)?.[1]);
    if (id >= 1 && id <= TOTAL && !a.burnt) mints[id - 1] = a.id;
  }
  if (result.items.length < 1000) break;
}

const found = mints.filter(Boolean).length;
if (found < 9900) throw new Error(`Only ${found} addresses found: data/mints.json is left as it was.`);
writeFileSync("data/mints.json", JSON.stringify(mints).replaceAll(",", ",\n") + "\n");
console.log(`${found} addresses written. Without one: ${mints.flatMap((m, i) => (m ? [] : `#${i + 1}`)).join(", ")}`);
