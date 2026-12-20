/**
 * Coin specifications for the per-coin melt value pages
 * (/coin-melt-value/[slug]). `asw` = actual precious-metal weight in troy oz.
 */

export type CoinPage = {
  slug: string;
  name: string;          // display name
  metal: "silver" | "gold";
  years: string;
  composition: string;
  grams: number;         // gross weight
  asw: number;           // troy oz of pure metal
  blurb: string;         // unique editorial paragraph
  related: string[];     // slugs
};

export const COIN_PAGES: CoinPage[] = [
  {
    slug: "morgan-dollar",
    name: "Morgan Silver Dollar",
    metal: "silver",
    years: "1878–1904, 1921",
    composition: "90% silver, 10% copper",
    grams: 26.73,
    asw: 0.7734,
    blurb:
      "The Morgan dollar is the most widely held US silver dollar. Common-date, circulated examples usually trade close to melt plus a modest premium, while key dates and high-grade coins can sell for many times their silver content. Melt value is the floor price, not the market price, for anything with collector appeal.",
    related: ["peace-dollar", "american-silver-eagle", "kennedy-half-dollar-1964"],
  },
  {
    slug: "peace-dollar",
    name: "Peace Silver Dollar",
    metal: "silver",
    years: "1921–1935",
    composition: "90% silver, 10% copper",
    grams: 26.73,
    asw: 0.7734,
    blurb:
      "Minted to commemorate the end of World War I, the Peace dollar has the same weight and silver content as the Morgan dollar. Most circulated common dates sell near melt value plus a small premium; scarcer dates and mint-state coins carry larger numismatic premiums.",
    related: ["morgan-dollar", "american-silver-eagle", "walking-liberty-half-dollar"],
  },
  {
    slug: "walking-liberty-half-dollar",
    name: "Walking Liberty Half Dollar",
    metal: "silver",
    years: "1916–1947",
    composition: "90% silver, 10% copper",
    grams: 12.5,
    asw: 0.3617,
    blurb:
      "The Walking Liberty half is a favorite of both collectors and silver stackers. Worn, common-date coins are typically valued by silver content, so they are priced off spot like other pre-1965 junk silver.",
    related: ["franklin-half-dollar", "kennedy-half-dollar-1964", "washington-quarter"],
  },
  {
    slug: "franklin-half-dollar",
    name: "Franklin Half Dollar",
    metal: "silver",
    years: "1948–1963",
    composition: "90% silver, 10% copper",
    grams: 12.5,
    asw: 0.3617,
    blurb:
      "Franklin halves were struck for only 16 years and all circulation issues are 90% silver. Most circulated examples are bought and sold on silver content, making melt value the practical reference price.",
    related: ["walking-liberty-half-dollar", "kennedy-half-dollar-1964", "roosevelt-dime"],
  },
  {
    slug: "kennedy-half-dollar-1964",
    name: "1964 Kennedy Half Dollar",
    metal: "silver",
    years: "1964",
    composition: "90% silver, 10% copper",
    grams: 12.5,
    asw: 0.3617,
    blurb:
      "The 1964 Kennedy half dollar is the only year struck for circulation in 90% silver. Starting in 1965 the half was changed to a 40% silver clad composition, so the 1964 date is the one to look for in pocket change and junk silver bags.",
    related: ["kennedy-half-dollar-40-percent", "franklin-half-dollar", "washington-quarter"],
  },
  {
    slug: "kennedy-half-dollar-40-percent",
    name: "1965–1970 Kennedy Half Dollar (40% Silver)",
    metal: "silver",
    years: "1965–1970",
    composition: "40% silver clad (outer layers 80% silver over a copper core)",
    grams: 11.5,
    asw: 0.1479,
    blurb:
      "From 1965 to 1970 the Kennedy half dollar contained 40% silver. These coins are often grouped with junk silver, but because of the lower silver content they trade at a smaller fraction of face-value-based pricing than 90% coins.",
    related: ["kennedy-half-dollar-1964", "franklin-half-dollar", "roosevelt-dime"],
  },
  {
    slug: "washington-quarter",
    name: "Washington Quarter (90% Silver)",
    metal: "silver",
    years: "1932–1964",
    composition: "90% silver, 10% copper",
    grams: 6.25,
    asw: 0.1808,
    blurb:
      "Pre-1965 Washington quarters are the backbone of junk silver. Four quarters ($1 face) hold 0.7232 troy oz of silver. Dealers generally price bags of quarters off spot, so melt value is the most useful number to know. Quarters dated 1965 or later are copper-nickel clad and contain no silver.",
    related: ["roosevelt-dime", "kennedy-half-dollar-1964", "morgan-dollar"],
  },
  {
    slug: "roosevelt-dime",
    name: "Roosevelt Dime (90% Silver)",
    metal: "silver",
    years: "1946–1964",
    composition: "90% silver, 10% copper",
    grams: 2.5,
    asw: 0.0723,
    blurb:
      "Roosevelt dimes dated 1964 or earlier are 90% silver. Ten dimes ($1 face) hold 0.723 troy oz of silver. Dimes dated 1965 and later are clad and have no silver content, so the date is the quick test.",
    related: ["mercury-dime", "washington-quarter", "kennedy-half-dollar-1964"],
  },
  {
    slug: "mercury-dime",
    name: "Mercury Dime (Winged Liberty Head)",
    metal: "silver",
    years: "1916–1945",
    composition: "90% silver, 10% copper",
    grams: 2.5,
    asw: 0.0723,
    blurb:
      "The Mercury dime shares its silver content with the Roosevelt dime. Worn common dates are valued near melt, while key dates such as the 1916-D carry large collector premiums far above silver value.",
    related: ["roosevelt-dime", "washington-quarter", "walking-liberty-half-dollar"],
  },
  {
    slug: "american-silver-eagle",
    name: "American Silver Eagle",
    metal: "silver",
    years: "1986–present",
    composition: ".999 fine silver",
    grams: 31.101,
    asw: 1.0,
    blurb:
      "The American Silver Eagle contains exactly one troy ounce of .999 silver, so its melt value equals the silver spot price. Dealers sell new Eagles at a premium over spot because of minting and demand, which is why the buy price sits above melt value.",
    related: ["morgan-dollar", "peace-dollar", "american-gold-eagle"],
  },
  {
    slug: "american-gold-eagle",
    name: "American Gold Eagle (1 oz)",
    metal: "gold",
    years: "1986–present",
    composition: "22-karat gold (91.67%), alloyed with silver and copper",
    grams: 33.931,
    asw: 1.0,
    blurb:
      "The 1 oz American Gold Eagle contains one troy ounce of pure gold in a coin that weighs 33.931 grams, with the balance made up of silver and copper for durability. Its melt value equals the gold spot price, and dealers typically charge a premium over spot to buy one.",
    related: ["krugerrand", "american-silver-eagle", "morgan-dollar"],
  },
  {
    slug: "krugerrand",
    name: "South African Krugerrand (1 oz)",
    metal: "gold",
    years: "1967–present",
    composition: "22-karat gold (91.67%), alloyed with copper",
    grams: 33.93,
    asw: 1.0,
    blurb:
      "The Krugerrand was the first modern bullion coin and contains one troy ounce of pure gold. Like the American Gold Eagle, its melt value equals the gold spot price, and it is typically bought and sold at a small premium to spot.",
    related: ["american-gold-eagle", "american-silver-eagle", "morgan-dollar"],
  },
];

export function getCoinPage(slug: string): CoinPage | undefined {
  return COIN_PAGES.find((c) => c.slug === slug);
}
