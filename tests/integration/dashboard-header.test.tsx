import { expect, test, vi } from "vitest";
import { renderToReadableStream } from "react-dom/server";
import { writeFile } from "node:fs/promises";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Home from "@/app/(dashboard)/page";
import Clients from "@/app/(dashboard)/clients/page";
import Settings from "@/app/(dashboard)/settings/page";
import { ClientDetails } from "@/components/clients/client-details";
import { DashboardPage } from "@/components/layout/page-header";
import { EntryPanel } from "@/components/entries/entry-panel";

vi.mock("@/server/lib/auth", () => ({ auth: async () => null }));
vi.mock("next/navigation", () => ({ redirect: () => null }));
vi.mock("@/server/modules/profile", () => ({ getProfile: async () => null }));

const client = {
  id: "abc", name: "Northfield Events", email: "hello@example.org",
  website: "https://example.org", phone: "+1 555 0100", notes: "Private text",
  address: "Street address", contactName: "Private contact", archivedAt: null,
};

async function render(children: React.ReactNode, fixture: string, archived = false) {
  const cache = new QueryClient();
  cache.setQueryData(["clients", "detail", client.id], { ...client, archivedAt: archived ? "2026-01-01" : null });
  cache.setQueryData(["clients", "list", "", false], [client]);
  const stream = await renderToReadableStream(
    <QueryClientProvider client={cache}>{children}</QueryClientProvider>,
  );
  await stream.allReady;
  const html = await new Response(stream).text();
  cache.clear();
  if (process.env.FUYA_LAYOUT_CHECK) {
    await writeFile(process.env.FUYA_LAYOUT_CHECK + "/" + fixture + ".html", html);
  }
  return html;
}

test.each([
  { name: "home", page: <Home />, title: "Home", action: "Add work" },
  { name: "clients", page: <Clients />, title: "Clients", action: "Add client" },
  { name: "settings", page: <Settings />, title: "Settings", action: null },
  { name: "report", page: <DashboardPage title="Report builder">{null}</DashboardPage>, title: "Report builder", action: null },
])("renders the appropriate header action on $name", async ({ name, page, title, action }) => {
  const html = await render(page, name);
  const header = html.match(/<header[^>]*>(.*?)<\/header>/)?.[1];
  expect(header).toContain(title);
  if (action) expect(header).toContain(action);
  expect(html.match(/Add (work|client)/g) ?? []).toEqual(action ? [action] : []);
  expect(html.match(/<h1\b/g)).toHaveLength(1);
});

test.each([false, true])("keeps the calendar and contact links visible, archived=%s", async archived => {
  const html = await render(<ClientDetails params={Promise.resolve({ id: client.id })} />,
    archived ? "archived" : "detail", archived);
  expect(html).toContain(client.name);
  expect(html).toContain("mailto:" + client.email);
  expect(html).toContain("tel:" + client.phone);
  expect(html).toContain(client.website);
  expect(html).toContain("Work calendar");
  expect(html).not.toContain(client.notes);
  expect(html).not.toContain(client.address);
  expect(html).not.toContain(client.contactName);
  expect(html.includes("Add work")).toBe(!archived);
});

test("work dialog keeps the client selector and batch entry action", async () => {
  const html = await render(<EntryPanel clientId="abc" onClose={vi.fn()} onSaved={vi.fn()} />, "entry");
  expect(html).toContain("<dialog");
  expect(html).toContain(client.name);
  expect(html).toContain("Save and add another");
});
