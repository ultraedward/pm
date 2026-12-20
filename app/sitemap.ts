import type { MetadataRoute } from "next";
import { fetchAllSpotPrices } from "@/lib/prices/fetchSpotPrices";
import { COIN_PAGES } from "@/lib/coinSpecs";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = "https://lode.rocks";

  // lastmod for price-driven pages = when the price data actually last changed
  // (not "now" on every request, which makes Google distrust lastmod).
  let priceUpdated: Date | undefined;
  try {
    const { fetchedAt } = await fetchAllSpotPrices();
    priceUpdated = fetchedAt ? new Date(fetchedAt) : undefined;
  } catch {
    priceUpdated = undefined;
  }

  return [
    // Dynamic pages — prices change continuously
    {
      url: base,
      lastModified: priceUpdated,
      changeFrequency: "hourly",
      priority: 1,
    },
    {
      url: `${base}/gram`,
      lastModified: priceUpdated,
      changeFrequency: "hourly",
      priority: 0.9,
    },
    {
      url: `${base}/coin-melt-calculator`,
      lastModified: priceUpdated,
      changeFrequency: "hourly",
      priority: 0.9,
    },
    {
      url: `${base}/junk-silver-calculator`,
      lastModified: priceUpdated,
      changeFrequency: "hourly",
      priority: 0.9,
    },
    {
      url: `${base}/silver-price`,
      lastModified: priceUpdated,
      changeFrequency: "hourly",
      priority: 1.0,
    },
    {
      url: `${base}/compare`,
      lastModified: priceUpdated,
      changeFrequency: "hourly",
      priority: 0.9,
    },
    // Semi-static feature pages
    {
      url: `${base}/gold-price-alerts`,
      lastModified: new Date("2026-04-11"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${base}/portfolio-tracker`,
      lastModified: new Date("2026-04-11"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    // /pricing omitted — noindexed (thin marketing page, not a search landing page)
    // Trust / transparency pages — linked from footer
    {
      url: `${base}/about`,
      lastModified: new Date("2026-04-19"),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${base}/methodology`,
      lastModified: new Date("2026-04-19"),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${base}/faq`,
      lastModified: new Date("2026-05-01"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    // Metal price detail pages — highest-volume searches
    {
      url: `${base}/gold-price`,
      lastModified: priceUpdated,
      changeFrequency: "hourly",
      priority: 1.0,
    },
    {
      url: `${base}/platinum-price`,
      lastModified: priceUpdated,
      changeFrequency: "hourly",
      priority: 0.95,
    },
    {
      url: `${base}/palladium-price`,
      lastModified: priceUpdated,
      changeFrequency: "hourly",
      priority: 0.9,
    },
    // Affiliate / editorial pages — high-intent, monetised
    {
      url: `${base}/gold-ira`,
      lastModified: new Date("2026-11-17"),
      changeFrequency: "monthly",
      priority: 0.85,
    },
    // Editorial / blog — earns links, builds topical authority
    {
      url: `${base}/blog`,
      lastModified: new Date("2026-05-24"),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${base}/blog/junk-silver-guide`,
      lastModified: new Date("2026-05-24"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${base}/blog/coin-melt-value-guide`,
      lastModified: new Date("2026-06-29"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    // Per-coin melt value pages — long-tail "[coin] melt value" queries
    ...COIN_PAGES.map((c) => ({
      url: `${base}/coin-melt-value/${c.slug}`,
      lastModified: priceUpdated,
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),
    // Legal + contact pages — rarely change
    {
      url: `${base}/contact`,
      lastModified: new Date("2026-04-18"),
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${base}/terms`,
      lastModified: new Date("2026-03-12"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${base}/privacy`,
      lastModified: new Date("2026-04-20"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}
