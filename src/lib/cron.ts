/**
 * Minimal standard (5-field) cron parser: minute hour day-of-month month day-of-week.
 * Supports *, lists, ranges, steps, month/day names and @macros.
 */

export type CronField = { values: number[]; any: boolean };
export type Cron = { minute: CronField; hour: CronField; dom: CronField; month: CronField; dow: CronField };

const MACROS: Record<string, string> = {
  "@yearly": "0 0 1 1 *",
  "@annually": "0 0 1 1 *",
  "@monthly": "0 0 1 * *",
  "@weekly": "0 0 * * 0",
  "@daily": "0 0 * * *",
  "@midnight": "0 0 * * *",
  "@hourly": "0 * * * *",
};

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const DAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

const SPECS = [
  { key: "minute", min: 0, max: 59 },
  { key: "hour", min: 0, max: 23 },
  { key: "dom", min: 1, max: 31 },
  { key: "month", min: 1, max: 12, names: MONTHS, offset: 1 },
  { key: "dow", min: 0, max: 7, names: DAYS, offset: 0 },
] as const;

export class CronError extends Error {
  field: number;
  constructor(field: number, message: string) {
    super(message);
    this.field = field;
  }
}

function parseValue(raw: string, spec: (typeof SPECS)[number], fieldIdx: number): number {
  const upper = raw.toUpperCase();
  if ("names" in spec) {
    const i = (spec.names as readonly string[]).indexOf(upper);
    if (i >= 0) return i + spec.offset;
  }
  if (!/^\d+$/.test(raw)) throw new CronError(fieldIdx, raw);
  const n = Number(raw);
  if (n < spec.min || n > spec.max) throw new CronError(fieldIdx, raw);
  return n;
}

function parseField(expr: string, fieldIdx: number): CronField {
  const spec = SPECS[fieldIdx];
  const set = new Set<number>();
  let any = false;
  for (const part of expr.split(",")) {
    const [rangePart, stepPart] = part.split("/");
    const step = stepPart === undefined ? 1 : Number(stepPart);
    if (!Number.isInteger(step) || step < 1) throw new CronError(fieldIdx, part);

    let from: number;
    let to: number;
    if (rangePart === "*") {
      from = spec.min;
      to = spec.key === "dow" ? 6 : spec.max;
      if (step === 1) any = true;
    } else if (rangePart.includes("-")) {
      const [a, b] = rangePart.split("-");
      from = parseValue(a, spec, fieldIdx);
      to = parseValue(b, spec, fieldIdx);
      if (from > to) throw new CronError(fieldIdx, part);
    } else {
      from = parseValue(rangePart, spec, fieldIdx);
      to = stepPart === undefined ? from : spec.key === "dow" ? 6 : spec.max;
    }
    for (let v = from; v <= to; v += step) set.add(spec.key === "dow" && v === 7 ? 0 : v);
  }
  return { values: [...set].sort((a, b) => a - b), any };
}

export function parseCron(input: string): Cron {
  const expr = MACROS[input.trim().toLowerCase()] ?? input.trim();
  const parts = expr.split(/\s+/);
  if (parts.length !== 5) throw new CronError(-1, String(parts.length));
  const [minute, hour, dom, month, dow] = parts.map((p, i) => parseField(p, i));
  return { minute, hour, dom, month, dow };
}

/** Next `count` run times after `from` (local time). */
export function nextRuns(cron: Cron, from: Date, count = 5): Date[] {
  const out: Date[] = [];
  const d = new Date(from);
  d.setSeconds(0, 0);
  d.setMinutes(d.getMinutes() + 1);
  const start = new Date(d);

  const dayMatches = (date: Date) => {
    const domOk = cron.dom.values.includes(date.getDate());
    const dowOk = cron.dow.values.includes(date.getDay());
    // Standard cron: if both day fields are restricted, either may match
    if (!cron.dom.any && !cron.dow.any) return domOk || dowOk;
    if (!cron.dom.any) return domOk;
    if (!cron.dow.any) return dowOk;
    return true;
  };

  const day = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  for (let i = 0; i < 366 * 8 && out.length < count; i++, day.setDate(day.getDate() + 1)) {
    if (!cron.month.values.includes(day.getMonth() + 1) || !dayMatches(day)) continue;
    for (const h of cron.hour.values) {
      for (const m of cron.minute.values) {
        const t = new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m);
        if (t >= start) out.push(t);
        if (out.length >= count) return out;
      }
    }
  }
  return out;
}

/* ───────────── Human-readable description ───────────── */

type Lang = "fi" | "en";

const L = {
  fi: {
    everyMinute: "Joka minuutti",
    everyNMinutes: (n: number) => `${n} minuutin välein`,
    everyHourAt: (m: string) => (m === "0" ? "Joka tasatunti" : `Joka tunti minuutilla ${m}`),
    at: (t: string) => `Klo ${t}`,
    minutesOf: (m: string, h: string) => `Minuuteilla ${m}, tunteina ${h}`,
    everyNHours: (n: number, m: string) => `${n} tunnin välein minuutilla ${m}`,
    hoursBetween: (m: string, h: string) => `Minuutilla ${m} tunteina ${h}`,
    onDom: (d: string) => `kuukauden ${d}. päivänä`,
    onDow: (d: string) => d,
    or: "tai",
    inMonths: (m: string) => `${m}`,
    and: "ja",
    days: ["sunnuntaisin", "maanantaisin", "tiistaisin", "keskiviikkoisin", "torstaisin", "perjantaisin", "lauantaisin"],
    weekdays: "arkipäivisin",
    weekends: "viikonloppuisin",
    months: ["tammikuussa", "helmikuussa", "maaliskuussa", "huhtikuussa", "toukokuussa", "kesäkuussa", "heinäkuussa", "elokuussa", "syyskuussa", "lokakuussa", "marraskuussa", "joulukuussa"],
  },
  en: {
    everyMinute: "Every minute",
    everyNMinutes: (n: number) => `Every ${n} minutes`,
    everyHourAt: (m: string) => (m === "0" ? "Every hour, on the hour" : `Every hour at minute ${m}`),
    at: (t: string) => `At ${t}`,
    minutesOf: (m: string, h: string) => `At minutes ${m} of hours ${h}`,
    everyNHours: (n: number, m: string) => `Every ${n} hours at minute ${m}`,
    hoursBetween: (m: string, h: string) => `At minute ${m} during hours ${h}`,
    onDom: (d: string) => `on day ${d} of the month`,
    onDow: (d: string) => `on ${d}`,
    or: "or",
    inMonths: (m: string) => `in ${m}`,
    and: "and",
    days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    weekdays: "weekdays",
    weekends: "weekends",
    months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  },
};

/** [1,2,3,5] -> "1–3, 5" with an optional label mapper */
function compress(values: number[], label: (n: number) => string = String, and = ","): string {
  const groups: string[] = [];
  for (let i = 0; i < values.length; i++) {
    let j = i;
    while (j + 1 < values.length && values[j + 1] === values[j] + 1) j++;
    groups.push(j - i >= 2 ? `${label(values[i])}–${label(values[j])}` : j === i ? label(values[i]) : `${label(values[i])}, ${label(values[j])}`);
    i = j;
  }
  if (groups.length > 1 && and !== ",") return `${groups.slice(0, -1).join(", ")} ${and} ${groups[groups.length - 1]}`;
  return groups.join(", ");
}

/** Detects a uniform step starting at the field minimum, e.g. 0,15,30,45 -> 15 */
function stepOf(values: number[], min: number, max: number): number | null {
  if (values.length < 2 || values[0] !== min) return null;
  const step = values[1] - values[0];
  for (let i = 1; i < values.length; i++) if (values[i] - values[i - 1] !== step) return null;
  return values[values.length - 1] + step > max ? step : null;
}

const pad = (n: number) => String(n).padStart(2, "0");

export function describeCron(c: Cron, lang: Lang): string {
  const l = L[lang];
  const sep = lang === "fi" ? "." : ":";
  const mins = c.minute.values;
  const hours = c.hour.values;
  let time: string;

  const minStep = stepOf(mins, 0, 59);
  const hourStep = stepOf(hours, 0, 23);

  if (c.minute.any && c.hour.any) time = l.everyMinute;
  else if (minStep && c.hour.any) time = l.everyNMinutes(minStep);
  else if (mins.length === 1 && c.hour.any) time = l.everyHourAt(String(mins[0]));
  else if (mins.length === 1 && hourStep) time = l.everyNHours(hourStep, String(mins[0]));
  else if (mins.length === 1 && hours.length <= 6)
    time = l.at(compress(hours, (h) => `${pad(h)}${sep}${pad(mins[0])}`, l.and));
  else if (mins.length === 1) time = l.hoursBetween(String(mins[0]), compress(hours));
  else time = l.minutesOf(compress(mins), c.hour.any ? "*" : compress(hours));

  const dayParts: string[] = [];
  if (!c.dow.any) {
    const v = c.dow.values;
    const text =
      v.join() === "1,2,3,4,5" ? l.weekdays : v.join() === "0,6" ? l.weekends : compress(v, (d) => l.days[d], l.and);
    dayParts.push(l.onDow(text));
  }
  if (!c.dom.any) dayParts.push(l.onDom(compress(c.dom.values)));
  const days = dayParts.join(` ${l.or} `);
  const months = c.month.any ? "" : l.inMonths(compress(c.month.values, (m) => l.months[m - 1], l.and));

  return [time, days, months].filter(Boolean).join(", ") + ".";
}

export const CRON_EXAMPLES = [
  "*/5 * * * *",
  "0 * * * *",
  "0 3 * * *",
  "30 8 * * 1-5",
  "0 0 1 * *",
  "0 9,12,18 * * *",
  "0 0 * * 0",
  "@daily",
];
