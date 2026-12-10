// All event times are entered and shown in Indian Standard Time (see README "Assumptions").
//
// Formatting is done by hand instead of with Intl.DateTimeFormat: Node and browsers ship
// different locale data, so Intl can produce "10:00 am" on the server and "10:00 AM" in the
// browser, which breaks React hydration. IST has no daylight saving, so a fixed offset is exact.

export const APP_TIME_ZONE = "Asia/Kolkata";
const IST_OFFSET = "+05:30";
const IST_OFFSET_MS = 330 * 60 * 1000;

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const pad = (n: number) => String(n).padStart(2, "0");

/** Date parts as seen on a clock in India. */
function istParts(value: Date | string) {
  const d = new Date(new Date(value).getTime() + IST_OFFSET_MS);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth(), // 0-11
    day: d.getUTCDate(),
    weekday: d.getUTCDay(),
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
  };
}

/** "2027-02-14" + "09:30" -> Date (interpreted as IST) */
export function combineDateTime(date: string, time: string): Date {
  return new Date(`${date}T${time}:00${IST_OFFSET}`);
}

/** Date -> { date: "2027-02-14", time: "09:30" } in IST, for pre-filling inputs */
export function splitDateTime(value: Date | string | null | undefined) {
  if (!value) return { date: "", time: "" };
  const p = istParts(value);
  return { date: `${p.year}-${pad(p.month + 1)}-${pad(p.day)}`, time: `${pad(p.hour)}:${pad(p.minute)}` };
}

type DateParts = { weekday?: unknown; day?: unknown; month?: unknown; year?: unknown };

/**
 * "Sat, 20 Feb 2027". Pass a part as `undefined` to leave it out,
 * e.g. formatDate(d, { weekday: undefined, year: undefined }) -> "20 Feb".
 */
export function formatDate(value: Date | string, opts: DateParts = {}) {
  const p = istParts(value);
  const show = (k: keyof DateParts) => !(k in opts) || opts[k] !== undefined;
  const main = [show("day") && p.day, show("month") && MONTHS[p.month], show("year") && p.year].filter(Boolean).join(" ");
  return show("weekday") ? `${WEEKDAYS[p.weekday]}, ${main}` : main;
}

/** "9:30 AM" */
export function formatTime(value: Date | string) {
  const p = istParts(value);
  const h12 = p.hour % 12 === 0 ? 12 : p.hour % 12;
  return `${h12}:${pad(p.minute)} ${p.hour < 12 ? "AM" : "PM"}`;
}

export function formatDateTime(value: Date | string) {
  return `${formatDate(value)}, ${formatTime(value)}`;
}

/** "2027-02-14" style key in IST, used for grouping registrations per day */
export function dayKey(value: Date | string) {
  return splitDateTime(value).date;
}
