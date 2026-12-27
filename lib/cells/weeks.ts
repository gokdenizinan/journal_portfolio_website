/** The CV's calendar: one square per week, from the start of university. */
export const firstWeek = Date.UTC(2023, 8, 4); // Monday, 4 September 2023
export const lastWeek = Date.UTC(2028, 5, 26); // the week the degree is due to end
export const weekMs = 7 * 24 * 60 * 60 * 1000;
export const weekCount = Math.round((lastWeek - firstWeek) / weekMs) + 1;

export function weekIndex(time: number): number {
  return Math.floor((time - firstWeek) / weekMs);
}

export function weekStart(index: number): Date {
  return new Date(firstWeek + index * weekMs);
}

/** `2026-02-01/2026-06-30`, or `2026-07-08/now` for something still going on. */
export function parseRange(range: string, now: number): [number, number] {
  const [from, to] = range.split('/');
  return [weekIndex(Date.parse(from)), weekIndex(to === 'now' ? now : Date.parse(to))];
}

/** Squares per week and weeks per row. The narrow strip uses half-years. */
export function stripLayout(narrow: boolean) {
  return narrow ? { perRow: 26, block: 3 } : { perRow: 52, block: 4 };
}
