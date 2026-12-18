import { expect, test } from "vitest";
import { parseISO } from "date-fns";
import { historyFilters, monthBounds, workDate } from "@/lib/work-dates";
import { entryQuery } from "@/schemas/entries";

test("work dates preserve local calendar days including leap day", () => {
  expect(workDate(parseISO("2028-02-29"))).toBe("2028-02-29");
  expect(monthBounds(new Date(2028, 1, 12))).toEqual({ from: "2028-02-01", to: "2028-02-29" });
  expect(monthBounds(new Date(2026, 11, 31))).toEqual({ from: "2026-12-01", to: "2026-12-31" });
});

test("single days and cross-month filters use inclusive bounds and trim search", () => {
  const day = { from: "2026-12-18", to: "2026-12-18" };
  expect(entryQuery.parse(historyFilters(day, "   "))).toEqual(day);
  const range = { from: "2026-12-29", to: "2027-01-02" };
  expect(entryQuery.parse(historyFilters(range, "  article  "))).toEqual({ ...range, q: "article" });
});
