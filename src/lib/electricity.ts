/**
 * Finnish spot electricity prices (Nord Pool, FI area) via api.porssisahko.net.
 * The v2 endpoint returns 15-minute prices in c/kWh, VAT included.
 */

export type PricePoint = {
  /** Interval start, epoch ms */
  start: number;
  /** Interval end (exclusive), epoch ms */
  end: number;
  /** c/kWh incl. VAT */
  price: number;
};

export const TZ = "Europe/Helsinki";

/** YYYY-MM-DD of an instant in Helsinki time */
export const dayKey = (ms: number) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(ms);

/** Averages 15-min points into hourly points */
export function toHourly(points: PricePoint[]): PricePoint[] {
  const buckets = new Map<number, PricePoint[]>();
  for (const p of points) {
    const hour = Math.floor(p.start / 3_600_000) * 3_600_000;
    const list = buckets.get(hour) ?? [];
    list.push(p);
    buckets.set(hour, list);
  }
  return [...buckets.entries()]
    .sort(([a], [b]) => a - b)
    .map(([start, list]) => ({
      start,
      end: start + 3_600_000,
      price: list.reduce((s, p) => s + p.price, 0) / list.length,
    }));
}

export const average = (points: PricePoint[]) =>
  points.length ? points.reduce((s, p) => s + p.price, 0) / points.length : 0;

/**
 * Cheapest contiguous window of `minutes` length that starts at or after `from`,
 * using 15-minute points. Returns null when not enough data remains.
 */
export function cheapestWindow(points: PricePoint[], minutes: number, from: number) {
  const slots = Math.max(1, Math.round(minutes / 15));
  // Start from the interval that contains `from`
  const future = points.filter((p) => p.end > from);
  if (future.length < slots) return null;

  let best: { startIdx: number; avg: number } | null = null;
  let sum = 0;
  for (let i = 0; i < future.length; i++) {
    sum += future[i].price;
    if (i >= slots) sum -= future[i - slots].price;
    if (i >= slots - 1) {
      // Skip windows with gaps in the data
      const first = future[i - slots + 1];
      if (future[i].end - first.start !== slots * 15 * 60_000) continue;
      const avg = sum / slots;
      if (!best || avg < best.avg) best = { startIdx: i - slots + 1, avg };
    }
  }
  if (!best) return null;
  const window = future.slice(best.startIdx, best.startIdx + slots);
  return { start: window[0].start, end: window[window.length - 1].end, avg: best.avg };
}
