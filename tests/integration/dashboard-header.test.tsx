import { expect, test, vi } from "vitest";
import { renderToReadableStream } from "react-dom/server";
import { writeFile } from "node:fs/promises";
import DashboardLayout from "@/app/(dashboard)/layout";
import Home from "@/app/(dashboard)/page";

const route = vi.hoisted(() => ({ path: "/" }));
vi.mock("next/navigation", () => ({
  usePathname: () => route.path,
  useParams: () => ({}),
}));
vi.mock("@/server/lib/auth", () => ({
  auth: async () => ({ user: { id: "fixture", name: "Alex Lee", email: "alex@example.org" } }),
}));
vi.mock("@/server/modules/profile", () => ({ getProfile: async () => null }));

test.each([
  ["/", "Home"], ["/clients", "Clients"], ["/settings", "Settings"],
  ["/clients/abc", "Client details"], ["/clients/abc/report", "Report builder"],
])("renders the page title and quick add together on %s", async (path, title) => {
  route.path = path;
  const stream = await renderToReadableStream(
    <DashboardLayout>{path === "/" ? <Home /> : null}</DashboardLayout>,
  );
  await stream.allReady;
  const html = await new Response(stream).text();
  const header = html.match(/<header[^>]*>(.*?)<\/header>/)?.[1];
  expect(header).toContain(title);
  expect(header).toContain("Add work");
  expect(html.match(/<h1\b/g)).toHaveLength(1);
  if (process.env.FUYA_LAYOUT_CHECK && (path === "/" || title === "Report builder")) {
    await writeFile(process.env.FUYA_LAYOUT_CHECK + (path === "/" ? "/home.html" : "/report.html"), html);
  }
});
