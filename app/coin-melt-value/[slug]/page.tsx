export const revalidate = 0;
export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchAllSpotPrices } from "@/lib/prices/fetchSpotPrices";
import { formatUpdated } from "@/lib/formatUpdated";
import { SiteFooter } from "@/components/SiteFooter";
import { COIN_PAGES, getCoinPage } from "@/lib/coinSpecs";

type Params = { params: { slug: string } };

function fmt(n: number) {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const coin = getCoinPage(params.slug);
  if (!coin) return {};
  const metalWord = coin.metal === "silver" ? "silver" : "gold";
  const title = `${coin.name} Melt Value Today`;
  const description = `${coin.name} melt value at today's ${metalWord} spot price. Contains ${coin.asw} troy oz of pure ${metalWord} (${coin.composition}). See the value of 1, 10, 100 coins and the formula.`;
  const url = `https://lode.rocks/coin-melt-value/${coin.slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function CoinMeltValuePage({ params }: Params) {
  const coin = getCoinPage(params.slug);
  if (!coin) notFound();

  const spots = await fetchAllSpotPrices();
  const spot = (coin.metal === "silver" ? spots.silver : spots.gold) ?? 0;
  const melt = spot * coin.asw;
  const metalLabel = coin.metal === "silver" ? "Silver" : "Gold";
  const url = `https://lode.rocks/coin-melt-value/${coin.slug}`;

  const quantities = [1, 5, 10, 20, 50, 100];
  const related = coin.related.map((s) => getCoinPage(s)).filter(Boolean);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://lode.rocks" },
          { "@type": "ListItem", position: 2, name: "Coin Melt Calculator", item: "https://lode.rocks/coin-melt-calculator" },
          { "@type": "ListItem", position: 3, name: `${coin.name} Melt Value`, item: url },
        ],
      },
      {
        "@type": "WebPage",
        "@id": `${url}#page`,
        url,
        name: `${coin.name} Melt Value Today`,
        isPartOf: { "@id": "https://lode.rocks/#site" },
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main id="main-content" className="overflow-x-hidden" style={{ backgroundColor: "var(--bg)", color: "var(--text)" }}>
        <section className="px-4 sm:px-6 pt-14 pb-8 sm:pt-20">
          <div className="mx-auto max-w-2xl space-y-4">
            <nav className="text-xs text-gray-600" aria-label="Breadcrumb">
              <Link href="/coin-melt-calculator" className="hover:text-gray-400">Coin Melt Calculator</Link>
              <span className="mx-2">/</span>
              <span>{coin.name}</span>
            </nav>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tighter leading-tight">
              {coin.name} Melt Value
            </h1>
            <p className="text-sm text-gray-400 leading-relaxed">
              {spot > 0 ? (
                <>
                  One {coin.name} contains {coin.asw} troy oz of pure {coin.metal}. At today&rsquo;s {coin.metal} spot
                  price of {fmt(spot)}/oz, its melt value is <strong className="text-white">{fmt(melt)}</strong>.{" "}
                  <span className="text-gray-600">{formatUpdated(spots.fetchedAt)}.</span>
                </>
              ) : (
                <>
                  One {coin.name} contains {coin.asw} troy oz of pure {coin.metal}. Multiply that by the current{" "}
                  {coin.metal} spot price to get its melt value.
                </>
              )}
            </p>
          </div>
        </section>

        <section className="border-t px-4 sm:px-6 py-8" style={{ borderColor: "var(--border)" }}>
          <div className="mx-auto max-w-2xl space-y-8">
            <div>
              <h2 className="text-base font-black text-white tracking-tight mb-3">Coin specifications</h2>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                <dt className="text-gray-600">Years minted</dt><dd className="text-gray-300">{coin.years}</dd>
                <dt className="text-gray-600">Composition</dt><dd className="text-gray-300">{coin.composition}</dd>
                <dt className="text-gray-600">Gross weight</dt><dd className="text-gray-300">{coin.grams} g</dd>
                <dt className="text-gray-600">Pure {coin.metal}</dt><dd className="text-gray-300">{coin.asw} troy oz ({(coin.asw * 31.1035).toFixed(3)} g)</dd>
              </dl>
            </div>

            <div>
              <h2 className="text-base font-black text-white tracking-tight mb-3">Melt value by quantity</h2>
              {spot > 0 ? (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs uppercase tracking-widest text-gray-600">
                      <th className="py-2 font-bold">Coins</th>
                      <th className="py-2 font-bold text-right">{metalLabel} content</th>
                      <th className="py-2 font-bold text-right">Melt value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {quantities.map((q) => (
                      <tr key={q} className="border-t" style={{ borderColor: "var(--border)" }}>
                        <td className="py-2 text-gray-300">{q}</td>
                        <td className="py-2 text-right text-gray-400">{(coin.asw * q).toFixed(4)} oz</td>
                        <td className="py-2 text-right font-bold text-white">{fmt(melt * q)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="text-sm text-gray-500">The live table is unavailable right now. Use the formula below.</p>
              )}
            </div>

            <div>
              <h2 className="text-base font-black text-white tracking-tight mb-3">How to calculate it</h2>
              <p className="text-sm text-gray-400 leading-relaxed">
                Melt value = pure {coin.metal} content (troy oz) &times; {coin.metal} spot price per troy ounce. For this
                coin: {coin.asw} &times; spot. If {coin.metal} is $30.00/oz, one coin is worth {fmt(coin.asw * 30)} in{" "}
                {coin.metal}. Melt value ignores any collector premium, dealer buy/sell spread, and refining fees, so
                it is a reference floor rather than a quote.
              </p>
            </div>

            <div>
              <h2 className="text-base font-black text-white tracking-tight mb-3">About the {coin.name}</h2>
              <p className="text-sm text-gray-400 leading-relaxed">{coin.blurb}</p>
            </div>

            <div>
              <h2 className="text-base font-black text-white tracking-tight mb-3">Related coins</h2>
              <ul className="space-y-1.5 text-sm">
                {related.map((r) => (
                  <li key={r!.slug}>
                    <Link href={`/coin-melt-value/${r!.slug}`} className="link-gold">{r!.name} melt value</Link>
                  </li>
                ))}
                <li><Link href="/coin-melt-calculator" className="link-gold">Full coin melt value calculator</Link></li>
                <li><Link href={coin.metal === "silver" ? "/silver-price" : "/gold-price"} className="link-gold">{metalLabel} price today</Link></li>
                {coin.metal === "silver" && <li><Link href="/junk-silver-calculator" className="link-gold">Junk silver calculator</Link></li>}
              </ul>
            </div>
          </div>
        </section>

        <SiteFooter />
      </main>
    </>
  );
}

export function generateStaticParams() {
  return COIN_PAGES.map((c) => ({ slug: c.slug }));
}
