import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SiteFooter } from "@/components/SiteFooter";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Your 2026 in Metals — Lode Year in Review",
  description:
    "Gold, silver, platinum and palladium in 2026: the year's return, high and low, plus your own portfolio and alert recap.",
  alternates: { canonical: "https://lode.rocks/wrapped" },
};

const YEAR = 2026;
const START = new Date(Date.UTC(YEAR, 0, 1));
const END = new Date(Date.UTC(YEAR + 1, 0, 1));
const METALS = ["gold", "silver", "platinum", "palladium"] as const;
type Metal = (typeof METALS)[number];

const usd0 = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const usd2 = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pct = (n: number) => `${n >= 0 ? "+" : ""}${n.toFixed(1)}%`;
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const dateLabel = (d: Date) =>
  d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

async function marketYear(metal: Metal) {
  const where = { metal, timestamp: { gte: START, lt: END } };
  const [first, last, hi, lo] = await Promise.all([
    prisma.price.findFirst({ where, orderBy: { timestamp: "asc" } }),
    prisma.price.findFirst({ where, orderBy: { timestamp: "desc" } }),
    prisma.price.findFirst({ where, orderBy: { price: "desc" } }),
    prisma.price.findFirst({ where, orderBy: { price: "asc" } }),
  ]);
  if (!first || !last || !hi || !lo) return null;
  return {
    metal,
    open: first.price,
    close: last.price,
    ret: ((last.price - first.price) / first.price) * 100,
    high: hi.price,
    highDate: hi.timestamp,
    low: lo.price,
    lowDate: lo.timestamp,
  };
}

async function personal() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return null;
  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return null;

  const [holdings, triggers, predictions, latest] = await Promise.all([
    prisma.holding.findMany({ where: { userId: user.id } }),
    prisma.alertTrigger.count({
      where: { alert: { userId: user.id }, triggeredAt: { gte: START, lt: END } },
    }),
    prisma.prediction.findMany({
      where: { userId: user.id, date: { startsWith: String(YEAR) }, voided: false, correct: { not: null } },
      select: { correct: true },
    }),
    Promise.all(
      METALS.map(async (m) => {
        const p = await prisma.price.findFirst({ where: { metal: m }, orderBy: { timestamp: "desc" } });
        return [m, p?.price ?? 0] as const;
      })
    ),
  ]);

  const spot = Object.fromEntries(latest) as Record<Metal, number>;
  let value = 0;
  let cost = 0;
  let ounces = 0;
  const byMetal: Record<string, number> = {};
  for (const h of holdings) {
    const v = h.ounces * (spot[h.metal as Metal] ?? 0);
    value += v;
    cost += h.ounces * h.purchasePrice;
    ounces += h.ounces;
    byMetal[h.metal] = (byMetal[h.metal] ?? 0) + v;
  }
  const top = Object.entries(byMetal).sort((a, b) => b[1] - a[1])[0];
  const correct = predictions.filter((p) => p.correct).length;

  return {
    firstName: user.name?.split(" ")[0] ?? null,
    holdingsCount: holdings.length,
    value,
    cost,
    gain: value - cost,
    gainPct: cost > 0 ? ((value - cost) / cost) * 100 : 0,
    ounces,
    topMetal: top ? { metal: top[0], share: value > 0 ? (top[1] / value) * 100 : 0 } : null,
    triggers,
    calls: predictions.length,
    callsCorrect: correct,
  };
}

const UP = "#4ade80";
const DOWN = "#f87171";
const card: React.CSSProperties = {
  border: "1px solid var(--border-strong)",
  background: "var(--surface)",
  borderRadius: 20,
};
const num: React.CSSProperties = { fontVariantNumeric: "tabular-nums", letterSpacing: "-0.03em" };

function SectionHead({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div className="space-y-2">
      <p className="label" style={{ color: "var(--gold-bright)" }}>{kicker}</p>
      <h2 className="text-3xl sm:text-4xl font-black" style={{ letterSpacing: "-0.04em", lineHeight: 1.05 }}>{title}</h2>
    </div>
  );
}

function Stat({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone?: "up" | "down" }) {
  const color = tone === "up" ? UP : tone === "down" ? DOWN : "var(--text)";
  return (
    <div className="p-6 flex flex-col justify-between gap-6" style={card}>
      <p className="label">{label}</p>
      <div>
        <p className="text-4xl font-black" style={{ ...num, color, lineHeight: 1 }}>{value}</p>
        {sub && <p className="mt-2 text-sm leading-snug" style={{ color: "var(--text-muted)" }}>{sub}</p>}
      </div>
    </div>
  );
}

function RangeBar({ low, high, close, up }: { low: number; high: number; close: number; up: boolean }) {
  const pos = high > low ? Math.min(100, Math.max(0, ((close - low) / (high - low)) * 100)) : 50;
  return (
    <div>
      <div className="relative h-1.5 rounded-full" style={{ background: "var(--border-strong)" }}>
        <div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{ width: `${pos}%`, background: up ? UP : DOWN, opacity: 0.55 }}
        />
        <div
          className="absolute top-1/2 h-3.5 w-3.5 rounded-full"
          style={{
            left: `${pos}%`,
            transform: "translate(-50%, -50%)",
            background: "var(--text)",
            boxShadow: "0 0 0 3px var(--surface)",
          }}
        />
      </div>
      <div className="mt-2 flex justify-between text-xs" style={{ ...num, color: "var(--text-muted)" }}>
        <span>Low {usd0(low)}</span>
        <span>High {usd0(high)}</span>
      </div>
    </div>
  );
}

export default async function WrappedPage() {
  const [market, me] = await Promise.all([
    Promise.all(METALS.map(marketYear)),
    personal().catch(() => null),
  ]);
  const rows = market.filter((m): m is NonNullable<typeof m> => !!m);
  const best = [...rows].sort((a, b) => b.ret - a.ret)[0];
  const rest = rows.filter((r) => r !== best);

  return (
    <main style={{ backgroundColor: "var(--bg)", color: "var(--text)" }}>
      {/* Hero */}
      <section
        className="px-5 sm:px-6 pt-16 sm:pt-28 pb-14 sm:pb-20"
        style={{ background: "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(212,175,55,0.10), transparent 70%)" }}
      >
        <div className="mx-auto max-w-3xl space-y-8">
          <p className="label" style={{ color: "var(--gold-bright)" }}>Lode · {YEAR} year in review</p>
          <h1 className="font-black" style={{ fontSize: "clamp(3rem, 11vw, 6.5rem)", letterSpacing: "-0.05em", lineHeight: 0.95 }}>
            Your year
            <br />
            <span style={{ color: "var(--gold-bright)" }}>in metals.</span>
          </h1>
          {best && (
            <p className="text-lg sm:text-xl max-w-xl" style={{ color: "var(--text-muted)", lineHeight: 1.5 }}>
              <strong style={{ color: "var(--text)" }}>{cap(best.metal)}</strong> led the way at{" "}
              <strong style={{ color: best.ret >= 0 ? UP : DOWN }}>{pct(best.ret)}</strong>. Here is how every metal
              moved, and how your own year looked.
            </p>
          )}
        </div>
      </section>

      <div className="px-5 sm:px-6">
        <div className="mx-auto max-w-3xl space-y-20 pb-24">
          {/* Market */}
          {best && (
            <section className="space-y-8">
              <SectionHead kicker="The market" title="How the metals moved" />

              {/* Spotlight */}
              <div
                className="p-7 sm:p-9 space-y-8"
                style={{
                  ...card,
                  borderColor: "rgba(212,175,55,0.35)",
                  background: "linear-gradient(160deg, rgba(212,175,55,0.08), var(--surface) 55%)",
                }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="label">Best performer</p>
                    <p className="mt-2 text-2xl font-black" style={{ letterSpacing: "-0.03em" }}>{cap(best.metal)}</p>
                  </div>
                  <p
                    className="font-black"
                    style={{ ...num, fontSize: "clamp(2.75rem, 10vw, 4.5rem)", lineHeight: 1, color: best.ret >= 0 ? UP : DOWN }}
                  >
                    {pct(best.ret)}
                  </p>
                </div>
                <p className="text-base" style={{ ...num, color: "var(--text-muted)" }}>
                  {usd0(best.open)} <span aria-hidden>→</span> <strong style={{ color: "var(--text)" }}>{usd0(best.close)}</strong> per oz
                </p>
                <RangeBar low={best.low} high={best.high} close={best.close} up={best.ret >= 0} />
              </div>

              {/* Others */}
              <div className="grid gap-4 sm:grid-cols-3">
                {rest.map((r) => (
                  <div key={r.metal} className="p-5 space-y-5" style={card}>
                    <div className="flex items-baseline justify-between">
                      <p className="text-base font-bold">{cap(r.metal)}</p>
                      <p className="text-lg font-black" style={{ ...num, color: r.ret >= 0 ? UP : DOWN }}>{pct(r.ret)}</p>
                    </div>
                    <RangeBar low={r.low} high={r.high} close={r.close} up={r.ret >= 0} />
                  </div>
                ))}
              </div>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                Spot prices recorded by Lode, Jan 1 to today. The dot marks where each metal sits in its 2026 range. Past performance does not predict future results.
              </p>
            </section>
          )}

          {/* Personal */}
          <section className="space-y-8">
            <SectionHead kicker="Your numbers" title={me?.firstName ? `${me.firstName}'s year` : "Your year"} />
            {me ? (
              <>
                {me.holdingsCount > 0 ? (
                  <div className="p-7 sm:p-9 space-y-3" style={{ ...card, background: "linear-gradient(160deg, rgba(212,175,55,0.06), var(--surface) 60%)" }}>
                    <p className="label">Portfolio value</p>
                    <p className="font-black" style={{ ...num, fontSize: "clamp(2.75rem, 10vw, 4.5rem)", lineHeight: 1 }}>
                      {usd0(me.value)}
                    </p>
                    <p className="text-base" style={{ ...num, color: me.gain >= 0 ? UP : DOWN }}>
                      {me.gain >= 0 ? "+" : "−"}{usd0(Math.abs(me.gain))} ({pct(me.gainPct)}) <span style={{ color: "var(--text-muted)" }}>vs. {usd0(me.cost)} cost</span>
                    </p>
                  </div>
                ) : (
                  <div className="p-7 sm:p-9" style={card}>
                    <p className="text-xl font-bold" style={{ letterSpacing: "-0.02em" }}>No holdings yet</p>
                    <p className="mt-2 text-base max-w-md" style={{ color: "var(--text-muted)" }}>
                      Add what you own and next year&apos;s recap will tell your portfolio&apos;s full story.
                    </p>
                    <Link href="/dashboard/holdings" className="btn-gold mt-6">Add holdings</Link>
                  </div>
                )}
                <div className="grid gap-4 sm:grid-cols-3">
                  {me.topMetal && (
                    <Stat label="Top metal" value={cap(me.topMetal.metal)} sub={`${me.topMetal.share.toFixed(0)}% of your portfolio`} />
                  )}
                  <Stat label="Ounces held" value={me.ounces.toFixed(me.ounces % 1 ? 2 : 0)} sub={`across ${me.holdingsCount} ${me.holdingsCount === 1 ? "holding" : "holdings"}`} />
                  <Stat label="Alerts fired" value={String(me.triggers)} sub={me.triggers === 1 ? "price alert caught for you" : "price alerts caught for you"} />
                  {me.calls > 0 && (
                    <Stat label="Daily calls" value={`${me.callsCorrect}/${me.calls}`} sub={`${Math.round((me.callsCorrect / me.calls) * 100)}% correct`} />
                  )}
                </div>
              </>
            ) : (
              <div className="p-7 sm:p-9" style={card}>
                <p className="text-xl font-bold" style={{ letterSpacing: "-0.02em" }}>Sign in to see your recap</p>
                <p className="mt-2 text-base max-w-md" style={{ color: "var(--text-muted)" }}>
                  Portfolio value, gain versus cost, your top metal, and the alerts that fired for you.
                </p>
                <Link href="/api/auth/signin?callbackUrl=/wrapped" className="btn-gold mt-6">Sign in</Link>
              </div>
            )}
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              Portfolio figures use current spot prices and the cost you entered. Not financial advice.
            </p>
          </section>
        </div>
      </div>
      <SiteFooter />
    </main>
  );
}
