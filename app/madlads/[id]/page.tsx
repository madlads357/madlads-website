import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/Button";
import { MagicEdenLogo, OpenSeaLogo, TensorLogo } from "@/components/Icons";
import { ONE_OF_ONE_TYPES, largeImage, originalImage, thumbImage } from "@/lib/madlads";
import { collection, ladTraits, mintOf, similarLads } from "@/lib/madlads-server";
import { itemOnMagicEden, itemOnOpenSea, itemOnTensor } from "@/data/site";

// One Lad's own page: /madlads/4144. Made on each visit (about 20 ms, no database).
// Shareable (its own preview image) and findable ("Mad Lad 4144" in search results).
// No generateStaticParams on purpose: it would store all 9,971 pages in Vercel's ISR cache, again after every
// deployment, and one crawler reading the sitemap would use up the free monthly writes. For the same reason,
// links to these pages have prefetch={false}: each prefetch is a call to the server.
type Props = { params: Promise<{ id: string }> };

const traitHref = (t: { name: string; value: string }) => `/madlads?${new URLSearchParams({ [t.name.toLowerCase()]: t.value })}`;
const fmt = (n: number) => n.toLocaleString("en-US");
const pct = (s: number) => `${(s * 100).toFixed(s < 0.01 ? 2 : 1)}%`;

function lad(raw: string) {
  const id = Number(raw);
  if (!/^\d{1,5}$/.test(raw) || !collection().byId.has(id)) return null;
  const traits = ladTraits(id)!;
  const type = traits.find((t) => t.name === "Type")?.value;
  const gender = traits.find((t) => t.name === "Gender")?.value;
  return { id, traits, type, gender };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const l = lad((await params).id);
  if (!l) return { title: "MAD LADS not found" };
  const title = `MAD LADS #${l.id}`;
  const key = l.traits
    .filter((t) => t.name !== "Type" && t.name !== "Gender")
    .slice(0, 3)
    .map((t) => `${t.name} ${t.value}`)
    .join(", ");
  const description = `MAD LADS #${l.id}: ${[l.type, l.gender].filter(Boolean).join(", ")}. ${key}. One of ${fmt(collection().lads.length)} MAD LADS on Solana.`;
  return {
    title,
    description,
    alternates: { canonical: `/madlads/${l.id}` },
    openGraph: { title, description },
    twitter: { card: "summary_large_image", site: "@MadLads", title, description },
  };
}

export default async function LadPage({ params }: Props) {
  const l = lad((await params).id);
  if (!l) notFound();
  const { byId, lads } = collection();
  const prev = byId.has(l.id - 1) ? l.id - 1 : null;
  const next = byId.has(l.id + 1) ? l.id + 1 : null;
  const mint = mintOf(l.id);
  const similar = similarLads(l.id);
  const badge = l.type === "Skull" ? "Skull" : l.type && ONE_OF_ONE_TYPES.includes(l.type) ? "1/1" : null;

  return (
    <>
      <Nav />
      <main id="main" className="pt-[72px] md:pt-[88px]">
        <div className="grid gap-10 px-4 py-10 md:px-page md:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-sunken ring-1 ring-black/5 lg:sticky lg:top-[112px] lg:self-start">
            {/* The thumbnail shows at once, the larger picture covers it when it arrives */}
            <Image src={thumbImage(l.id)} alt={`MAD LADS #${l.id}`} fill preload unoptimized className="object-cover" />
            <Image src={largeImage(l.id)} alt="" fill loading="eager" unoptimized className="object-cover" />
            {badge && <span className="absolute top-4 right-4 rounded-full bg-night/80 px-3 py-1.5 text-xs font-semibold tracking-wide text-white uppercase backdrop-blur">{badge}</span>}
          </div>

          <div className="flex flex-col gap-8">
            <header className="flex flex-col gap-3">
              <Link href="/madlads" className="t-eyebrow text-accent hover:underline">
                ← All MAD LADS
              </Link>
              <h1 className="t-display-l tabular-nums">#{l.id}</h1>
              <p className="t-body-l text-muted">
                {[l.type, l.gender].filter(Boolean).join(" · ")} · one of {fmt(lads.length)} MAD LADS
              </p>
            </header>

            <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {l.traits.map((t) => (
                <div key={t.name} className="relative flex h-full flex-col gap-1 rounded-xl bg-surface p-3 ring-1 ring-line transition-all hover:-translate-y-0.5 hover:ring-ink">
                  <dt className="t-eyebrow text-muted">{t.name}</dt>
                  <dd className="leading-tight font-semibold">
                    {/* the link covers the whole card (after:inset-0) */}
                    <Link href={traitHref(t)} title={`See every LAD with ${t.name}: ${t.value}`} className="after:absolute after:inset-0 after:rounded-xl">
                      {t.value}
                    </Link>
                  </dd>
                  <dd className="mt-auto pt-1">
                    <span className="block h-1 overflow-hidden rounded-full bg-sunken">
                      <span className="block h-full rounded-full bg-accent" style={{ width: `${Math.max(2, Math.min(100, t.share * 100))}%` }} />
                    </span>
                    <span className="mt-1 block text-[11px] text-muted">{t.count === 1 ? "1 of 1" : `${fmt(t.count)} LADS · ${pct(t.share)}`}</span>
                  </dd>
                </div>
              ))}
            </dl>

            <div className="flex flex-col gap-6">
              {/* "View", not "Buy": most Lads are not for sale, the marketplace shows if this one is */}
              {mint && (
                // Phones: the three share one row
                <div className="grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap sm:gap-3">
                  <Button href={itemOnMagicEden(mint)} variant="magic-eden" className="max-sm:gap-1.5 max-sm:px-1 max-sm:text-[13px]" title="View on Magic Eden" external>
                    View on <MagicEdenLogo className="-my-1 h-4 w-auto sm:h-[18px]" />
                  </Button>
                  <Button href={itemOnTensor(mint)} variant="secondary" className="max-sm:gap-1.5 max-sm:px-1 max-sm:text-[13px]" title="View on Tensor" external>
                    View on <TensorLogo className="-my-1 h-5 w-auto" />
                  </Button>
                  <Button href={itemOnOpenSea(mint)} variant="opensea" className="max-sm:gap-1.5 max-sm:px-1 max-sm:text-[13px]" title="View on OpenSea" external>
                    View on <OpenSeaLogo className="-my-1 h-5 w-auto" />
                  </Button>
                </div>
              )}
              <div className="flex flex-wrap gap-x-5 gap-y-3 text-sm font-semibold text-accent">
                <Link href={`/madlads?id=${l.id}`} className="underline underline-offset-4">
                  Open in the explorer
                </Link>
                <a href={originalImage(l.id)} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                  Full-resolution image ↗
                </a>
              </div>
            </div>

            <nav aria-label="Other LADS" className="flex justify-between border-t border-line pt-6 text-sm font-semibold">
              {prev ? (
                <Link href={`/madlads/${prev}`} prefetch={false} className="hover:text-accent">
                  ← #{prev}
                </Link>
              ) : (
                <span />
              )}
              {next && (
                <Link href={`/madlads/${next}`} prefetch={false} className="hover:text-accent">
                  #{next} →
                </Link>
              )}
            </nav>
          </div>
        </div>

        {/* Lads with the same rarest trait */}
        {similar && (
          <section aria-labelledby="similar-title" className="border-t border-line px-4 py-16 md:px-page md:py-20">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
              <div className="flex flex-col gap-3">
                <p className="t-eyebrow text-accent">Same {similar.name.toLowerCase()}</p>
                <h2 id="similar-title" className="t-h2">
                  {similar.value}
                </h2>
              </div>
              <Button href={traitHref(similar)} variant="secondary">
                {`See all ${fmt(similar.count)} →`}
              </Button>
            </div>
            <ul className="grid grid-cols-3 gap-2 md:grid-cols-6 md:gap-3">
              {similar.ids.map((id) => (
                <li key={id}>
                  <Link href={`/madlads/${id}`} prefetch={false} className="group relative block aspect-[4/5] overflow-hidden rounded-[4px] bg-sunken">
                    <Image
                      src={thumbImage(id)}
                      alt={`MAD LADS #${id}`}
                      fill
                      unoptimized
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06] group-hover:-rotate-1"
                    />
                    <span className="absolute bottom-2 left-2 rounded-[3px] bg-white px-2 py-1 text-xs font-semibold text-night">#{id}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
