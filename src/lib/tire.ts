export type TireSize = { width: number; aspect: number; rim: number };

export type TireMetrics = {
  sidewall: number; // mm
  diameter: number; // mm
  circumference: number; // mm
};

export function tireMetrics({ width, aspect, rim }: TireSize): TireMetrics {
  const sidewall = (width * aspect) / 100;
  const diameter = rim * 25.4 + 2 * sidewall;
  return { sidewall, diameter, circumference: Math.PI * diameter };
}

export function percentDiff(original: number, next: number) {
  return original === 0 ? 0 : ((next - original) / original) * 100;
}

export type Severity = "small" | "medium" | "large";

export function severity(pct: number): Severity {
  const a = Math.abs(pct);
  if (a <= 3) return "small";
  if (a <= 5) return "medium";
  return "large";
}

export const widths = Array.from({ length: 25 }, (_, i) => 135 + i * 10); // 135–375
export const aspects = Array.from({ length: 13 }, (_, i) => 25 + i * 5); // 25–85
export const rims = Array.from({ length: 12 }, (_, i) => 13 + i); // 13–24
