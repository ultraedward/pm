import { SiteFooter } from "@/components/SiteFooter";

export const metadata = {
  title: "About Lode — Independent Precious Metals Price Tracker",
  description:
    "Lode is an independent precious metals price tracker — gold, silver, platinum, and palladium prices, a coin melt calculator, a portfolio tracker, and email price alerts. Built for people who hold physical metal.",
  alternates: {
    canonical: "https://lode.rocks/about",
  },
  openGraph: {
    title: "About Lode — Independent Precious Metals Price Tracker",
    description:
      "An independent precious metals price tracker built for people who hold physical metal. Independent rankings; dealer links may earn Lode a commission, disclosed on every page.",
    url: "https://lode.rocks/about",
  },
  twitter: {
    card: "summary_large_image",
    title: "About Lode — Independent Precious Metals Price Tracker",
    description:
      "An independent precious metals price tracker built for people who hold physical metal. Independent rankings; dealer links may earn Lode a commission, disclosed on every page.",
  },
};

const aboutJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home",  "item": "https://lode.rocks" },
        { "@type": "ListItem", "position": 2, "name": "About", "item": "https://lode.rocks/about" },
      ],
    },
    {
      "@type": "WebPage",
      "@id": "https://lode.rocks/about#page",
      "url": "https://lode.rocks/about",
      "name": "About Lode — Independent Precious Metals Price Tracker",
      "description": "Lode is an independent precious metals price tracker — gold, silver, platinum, and palladium prices, a coin melt calculator, a portfolio tracker, and email price alerts. Built for people who hold physical metal.",
      "isPartOf": { "@id": "https://lode.rocks/#site" },
      "about": { "@id": "https://lode.rocks/#org" },
    },
  ],
};

export default function AboutPage() {
  return (
    <>
    <main className="px-6 pt-12 sm:pt-24" style={{ backgroundColor: "var(--bg)", color: "var(--text)" }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutJsonLd) }}
      />
      <div className="mx-auto max-w-2xl space-y-12 pb-20 sm:pb-28">

        <div>
          <p className="label mb-2">About</p>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">About Lode</h1>
          <p className="mt-3 text-sm" style={{ color: "var(--text-muted)" }}>
            An independent precious metals price tracker, built for people who actually hold physical metal.
          </p>
        </div>

        {/* At-a-glance — the things a skeptical visitor needs to see first */}
        <section
          className="border p-6 space-y-3 text-sm"
          style={{ borderColor: "var(--border)" }}
        >
          <p className="label">At a glance</p>
          <ul className="space-y-2 text-sm" style={{ color: "var(--text-muted)" }}>
            <li><span className="text-white font-semibold">What it is:</span> gold and silver spot prices, plus platinum and palladium — a coin melt calculator, gram converter, portfolio tracker, and email price alerts.</li>
            <li><span className="text-white font-semibold">What it isn&rsquo;t:</span> a dealer, a broker, an exchange, or financial advice. We don&rsquo;t hold anything for you.</li>
            <li><span className="text-white font-semibold">How we fund it:</span> affiliate commissions on dealer clicks from the <a href="/compare" className="link-gold">compare</a> page. No ads, no data sales. Rankings sort by price, not by who pays us.</li>
            <li><span className="text-white font-semibold">How to verify it:</span> cross-check any spot price against Kitco or a broker terminal — numbers should match within pennies. See <a href="/methodology" className="link-gold">methodology</a>.</li>
          </ul>
        </section>

        <div className="space-y-8 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>

          <section className="space-y-3">
            <h2 className="text-base font-bold" style={{ color: "var(--text)" }}>What Lode does</h2>
            <p>
              Lode tracks gold and silver spot prices, plus platinum and palladium (futures-based — see our methodology page). It lets you calculate coin melt values, convert between troy ounces and grams, track a physical-metal portfolio at current prices, and get an email when a price target you set is crossed.
            </p>
            <p>
              It&rsquo;s built as a small, focused tool for the person holding the metal — not the person selling it to you.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-bold" style={{ color: "var(--text)" }}>How we make money</h2>
            <p>
              When you click a dealer link on the <a href="/compare" className="link-gold">compare</a> page and end up buying, Lode may earn an affiliate commission at no cost to you. That&rsquo;s disclosed on the page itself (the FTC requires it) and it&rsquo;s currently our only revenue stream — no ads, no tracking cookies sold to third parties, no data-broker relationships.
            </p>
            <p>
              <span className="font-semibold" style={{ color: "var(--text)" }}>Commissions do not affect rankings.</span> The compare page sorts by estimated total cost — today's spot price × coin weight + a hand-maintained dealer premium. A cheaper dealer that pays us nothing still ranks ahead of a more expensive dealer that pays us.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-bold" style={{ color: "var(--text)" }}>Dig deeper</h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li><a href="/methodology" className="link-gold">Methodology</a> — where prices come from and how calculations work.</li>
              <li><a href="/faq" className="link-gold">FAQ</a> — how alerts work, what happens to your data, and common questions.</li>
              <li><a href="/privacy" className="link-gold">Privacy</a> — what we collect and what we don&rsquo;t.</li>
            </ul>
          </section>

          <p className="text-xs text-gray-600">
            Questions, bug reports, or press:{" "}
            <a
              href="mailto:hello@lode.rocks"
              className="link-gold"
            >
              hello@lode.rocks
            </a>
            . A human reads every message.
          </p>

        </div>
      </div>
      <SiteFooter />
      </main>
  </>
  );
}
