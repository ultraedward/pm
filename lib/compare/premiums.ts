// Dealer premiums over spot, in USD, per single coin (qty 1).
//
// These are hand-tuned baseline values — the single thing to edit when
// premiums shift. All comparison prices on /compare are computed as:
//
//   dealer price = (oz × spot) + premium
//
// so the ordering stays accurate as spot moves; only the absolute
// premiums need periodic maintenance.
//
// IMPORTANT: When you adjust any premium below, update PREMIUMS_LAST_REVIEWED
// to today's date (YYYY-MM-DD). The /compare page surfaces this date as a
// freshness signal — claiming a freshness date and then not honoring it is
// worse for trust than not claiming one at all.
//
// NOTE: These default to reasonable 2026 single-piece premiums. A later
// iteration can swap this for a small DB table or a scheduled scraper
// without touching the UI — just export the same shape from this file
// plus a per-row verifiedAt date.

import type { CompareCoin } from "./coins";
import type { Dealer } from "./dealers";

type PremiumTable = Record<CompareCoin["id"], Record<Dealer["id"], number>>;

export const PREMIUMS: PremiumTable = {
  // Reviewed 2026-12-18. "confirmed" = premium computed from a dealer product
  // page's check/wire price (qty 1) minus the spot shown on that same page.
  // "est." = not re-confirmed this review (carried forward or inferred) and
  // may be off by several dollars; treat as approximate.
  "silver-eagle": {
    apmex:       15.49,  // est. (carried forward from 2026-05)
    jmbullion:   15.99,  // est. (carried forward; JM product page not retrievable)
    sdbullion:   11.12,  // est.: $55.36 sdbullion.com listing - ~$44.24 silver (apmex.com ticker, 2026-12-18)
    moneymetals: 13.00,  // est. (carried forward)
  },
  "gold-eagle": {
    apmex:       285.00, // confirmed: $4,013.79 (1-9, check/wire) - $3,728.80 spot, apmex.com 2026-12-18
    jmbullion:   299.00, // est. (historically ~$14 above APMEX)
    sdbullion:   222.00, // est.: $3,950.46 sdbullion.com listing - ~$3,728.80 spot
    moneymetals: 303.00, // est. (historically ~$18 above APMEX)
  },
  "silver-maple": {
    apmex:        9.99,  // est. (carried forward)
    jmbullion:   12.00,  // est. (carried forward)
    sdbullion:    6.15,  // confirmed: $60.70 (1-24, check/wire) - $54.55 spot on the same sdbullion.com page
    moneymetals:  7.50,  // est. (carried forward)
  },
  "gold-maple": {
    // APMEX row is hidden (empty slug in coins.ts) — they only carry a
    // .99999 + assay card SKU, not a standard .9999 random-year Maple.
    apmex:         0,    // unused — row hidden by empty slug in coins.ts
    jmbullion:   195.00, // est. (carried forward, not re-confirmed)
    sdbullion:   161.00, // est. (carried forward, not re-confirmed)
    moneymetals: 193.00, // est. (carried forward, not re-confirmed)
  },
};

export function premiumFor(coinId: CompareCoin["id"], dealerId: Dealer["id"]): number {
  return PREMIUMS[coinId]?.[dealerId] ?? 0;
}

// Date the PREMIUMS table was last hand-reviewed. Surfaced on /compare so
// users can judge how fresh the comparison really is. Update whenever you
// edit any value above. ISO format (YYYY-MM-DD) — the UI formats it for
// display.
export const PREMIUMS_LAST_REVIEWED = "2026-12-18";
