import { endOfMonth, format, startOfMonth } from "date-fns";

export function workDate(date: Date) {
  return format(date, "yyyy-MM-dd");
}

export function monthBounds(date: Date) {
  return { from: workDate(startOfMonth(date)), to: workDate(endOfMonth(date)) };
}

export function historyFilters(range: { from: string; to: string }, query: string) {
  const q = query.trim();
  return q ? { ...range, q } : range;
}
