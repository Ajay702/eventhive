// All event times are entered and shown in Indian Standard Time (see README "Assumptions").
// Using one fixed zone keeps server rendering and browser rendering identical.
export const APP_TIME_ZONE = "Asia/Kolkata";
const IST_OFFSET = "+05:30";

/** "2027-02-14" + "09:30" -> Date (interpreted as IST) */
export function combineDateTime(date: string, time: string): Date {
  return new Date(`${date}T${time}:00${IST_OFFSET}`);
}

/** Date -> { date: "2027-02-14", time: "09:30" } in IST, for pre-filling inputs */
export function splitDateTime(value: Date | string | null | undefined) {
  if (!value) return { date: "", time: "" };
  const d = new Date(value);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: APP_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(d);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return { date: `${get("year")}-${get("month")}-${get("day")}`, time: `${get("hour")}:${get("minute")}` };
}

export function formatDate(value: Date | string, opts: Intl.DateTimeFormatOptions = {}) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: APP_TIME_ZONE,
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    ...opts,
  }).format(new Date(value));
}

export function formatTime(value: Date | string) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: APP_TIME_ZONE,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(value));
}

export function formatDateTime(value: Date | string) {
  return `${formatDate(value)}, ${formatTime(value)}`;
}

/** "2027-02-14" style key in IST, used for grouping registrations per day */
export function dayKey(value: Date | string) {
  return splitDateTime(value).date;
}
