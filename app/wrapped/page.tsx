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

function Stat({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone?: "up" | "down" }) {
  const color = tone === "up" ? "#4ade80" : tone === "down" ? "#f87171" : "var(--text)";
  return (
    <div className="rounded-2xl border p-5" style={{ borderColor: "var(--border-strong)", background: "var(--surface)" }}>
      <p className="label">{label}</p>
      <p className="mt-2 text-3xl font-black tracking-tight" style={{ color }}>{value}</p>
      {sub && <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>{sub}</p>}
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

  return (
    <main className="px-4 sm:px-6 pt-12 sm:pt-20" style={{ backgroundColor: "var(--bg)", color: "var(--text)" }}>
      <div className="mx-auto max-w-3xl space-y-12 pb-20">
        {/* Hero */}
        <header className="space-y-4">
          <p className="label">Lode · Year in review</p>
          <h1
            className="font-black tracking-tight"
            style={{ fontSize: "clamp(2.5rem, 8vw, 4.5rem)", letterSpacing: "-0.04em", lineHeight: 1 }}
          >
            Your {YEAR}
            <br />
            <span style={{ color: "var(--gold-bright)" }}>in metals.</span>
          </h1>
          <p className="text-base max-w-xl" style={{ color: "var(--text-muted)" }}>
            {best
              ? `${cap(best.metal)} led the year at ${pct(best.ret)}. Here is how every metal moved, and how your own year looked.`
              : "How every metal moved this year, and how your own year looked."}
          </p>
        </header>

        {/* Market */}
        {rows.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-2xl font-black tracking-tight">The market</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {rows.map((r) => (
                <div
                  key={r.metal}
                  className="rounded-2xl border p-5 space-y-3"
                  style={{ borderColor: "var(--border-strong)", background: "var(--surface)" }}
                >
                  <div className="flex items-baseline justify-between">
                    <p className="text-lg font-bold">{cap(r.metal)}</p>
                    <p className="text-2xl font-black" style={{ color: r.ret >= 0 ? "#4ade80" : "#f87171" }}>
                      {pct(r.ret)}
                    </p>
                  </div>
                  <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                    {usd0(r.open)} → {usd0(r.close)} per oz
                  </p>
                  <div className="flex justify-between text-sm">
                    <span>
                      <span style={{ color: "var(--text-muted)" }}>High </span>
                      <strong>{usd0(r.high)}</strong>
                      <span style={{ color: "var(--text-muted)" }}> · {dateLabel(r.highDate)}</span>
                    </span>
                    <span>
                      <span style={{ color: "var(--text-muted)" }}>Low </span>
                      <strong>{usd0(r.low)}</strong>
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              Based on spot prices recorded by Lode between Jan 1 and today. Past performance does not predict future results.
            </p>
          </section>
        )}

        {/* Personal */}
        <section className="space-y-4">
          <h2 className="text-2xl font-black tracking-tight">
            {me?.firstName ? `${me.firstName}'s year` : "Your year"}
          </h2>
          {me ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {me.holdingsCount > 0 ? (
                <>
                  <Stat label="Portfolio value" value={usd0(me.value)} sub={`${me.ounces.toFixed(2)} oz across ${me.holdingsCount} holdings`} />
                  <Stat
                    label="Gain vs. cost"
                    value={`${me.gain >= 0 ? "+" : "−"}${usd0(Math.abs(me.gain))}`}
                    sub={`${pct(me.gainPct)} on ${usd0(me.cost)} invested`}
                    tone={me.gain >= 0 ? "up" : "down"}
                  />
                  {me.topMetal && (
                    <Stat label="Top metal" value={cap(me.topMetal.metal)} sub={`${me.topMetal.share.toFixed(0)}% of your portfolio`} />
                  )}
                </>
              ) : (
                <div className="sm:col-span-2 rounded-2xl border p-5" style={{ borderColor: "var(--border-strong)", background: "var(--surface)" }}>
                  <p className="text-base font-semibold">No holdings yet</p>
                  <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
                    Add what you own and next year's recap will show your portfolio's full story.
                  </p>
                  <Link href="/dashboard/holdings" className="btn-gold mt-4">Add holdings</Link>
                </div>
              )}
              <Stat label="Alerts triggered" value={String(me.triggers)} sub={me.triggers === 1 ? "price alert fired for you" : "price alerts fired for you"} />
              {me.calls > 0 && (
                <Stat
                  label="Daily calls"
                  value={`${me.callsCorrect}/${me.calls}`}
                  sub={`${Math.round((me.callsCorrect / me.calls) * 100)}% correct`}
                />
              )}
            </div>
          ) : (
            <div className="rounded-2xl border p-6" style={{ borderColor: "var(--border-strong)", background: "var(--surface)" }}>
              <p className="text-base font-semibold">Sign in to see your own recap</p>
              <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
                Portfolio value, gain versus cost, alerts that fired, and your top metal.
              </p>
              <Link href="/api/auth/signin?callbackUrl=/wrapped" className="btn-gold mt-4">Sign in</Link>
            </div>
          )}
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            Portfolio figures use current spot prices and the cost you entered. They are not financial advice.
          </p>
        </section>
      </div>
      <SiteFooter />
    </main>
  );
}
