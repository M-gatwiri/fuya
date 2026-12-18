import { expect, test } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WorkHistory } from "@/components/entries/work-history";
import { monthBounds } from "@/lib/work-dates";

test("a month with two entries on one day marks one date and groups both entries", () => {
  const cache = new QueryClient();
  const month = monthBounds(new Date());
  cache.setQueryData(["entries", "acme", month], ["First task", "Second task"].map(description => ({
    description, id: description, workDate: month.from, category: "other", status: "done",
    privateNote: "confidential note",
  })));
  const html = renderToStaticMarkup(
    <QueryClientProvider client={cache}>
      <WorkHistory clientId="acme" archived={false} />
    </QueryClientProvider>,
  );
  expect(html.match(/, work logged/g)).toHaveLength(1);
  expect(html.match(/<h3/g)).toHaveLength(1);
  expect(html).toContain("First task");
  expect(html).toContain("Second task");
  expect(html).not.toContain("confidential note");
  cache.clear();
});
