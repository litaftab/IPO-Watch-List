const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** '2026-08-25' -> 'Aug 25' */
export function shortDate(iso: string): string {
  const d = new Date(iso + "T00:00:00");
  return `${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

export function datesText(openIso: string, closeIso: string): string {
  return `Opens ${shortDate(openIso)} · Closes ${shortDate(closeIso)}`;
}

/** Whole days between today and the close date, floor at 0. Negative once closed. */
export function daysUntil(closeIso: string): number {
  const close = new Date(closeIso + "T00:00:00").getTime();
  const today = new Date();
  const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  return Math.round((close - todayMidnight) / (1000 * 60 * 60 * 24));
}

export function daysLeftText(closeIso: string): string {
  const n = daysUntil(closeIso);
  if (n > 0) return `Closes in ${n} day${n === 1 ? "" : "s"}`;
  if (n === 0) return "Closes today";
  return "Closed";
}
