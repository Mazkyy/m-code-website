import "server-only";
import { cacheLife } from "next/cache";
import type { PricePoint } from "./electricity";

type ApiResponse = { prices: { price: number; startDate: string; endDate: string }[] };

/** Latest ~2 days of 15-min FI spot prices (c/kWh incl. VAT) from api.porssisahko.net */
export async function getSpotPrices(): Promise<PricePoint[]> {
  "use cache";
  // New prices arrive once a day (~14:00), but refresh every 15 min to stay current.
  cacheLife({ stale: 300, revalidate: 900, expire: 86400 });

  try {
    const res = await fetch("https://api.porssisahko.net/v2/latest-prices.json", {
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return [];
    const data = (await res.json()) as ApiResponse;
    return data.prices
      .map((p) => ({
        start: Date.parse(p.startDate),
        end: Date.parse(p.endDate) + 1, // API end is xx:59.999
        price: p.price,
      }))
      .filter((p) => Number.isFinite(p.start) && Number.isFinite(p.price))
      .sort((a, b) => a.start - b.start);
  } catch {
    return [];
  }
}
