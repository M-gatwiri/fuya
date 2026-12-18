import { z } from "zod";

export const categories = {
  blog: "Blog", internal_linking: "Internal linking", website_update: "Website update", other: "Other",
} as const;
export const optimisations = {
  meta_title: "Meta title", meta_description: "Meta description", headers: "H1/H2 headers",
  image_alt: "Image alt text", content: "Content", schema_markup: "Schema markup",
  internal_links: "Internal links", external_links: "External links",
} as const;

function keys<T extends Record<string, string>>(values: T) {
  return Object.keys(values) as Array<keyof T & string>;
}
export const categoryKeys = keys(categories);
export const optimisationKeys = keys(optimisations);
export const choices = z.array(z.enum(optimisationKeys)).max(optimisationKeys.length);

export const entryFields = z.strictObject({
  clientId: z.string().trim().min(1, "Select a client."),
  workDate: z.iso.date("Choose a valid work date."),
  category: z.enum(categoryKeys),
  description: z.string().trim().min(1, "Describe the work.").max(10000),
  title: z.string().trim().max(200).optional(),
  status: z.enum(["done", "in_progress"]).optional(),
  privateNote: z.string().trim().max(5000).optional(),
  url: z.string().trim().max(2048).pipe(z.union([z.literal(""), z.httpUrl()])).optional(),
  keyword: z.string().trim().max(300).optional(),
  optimisations: choices.optional(),
});

export const entryPatch = entryFields.partial().refine(data => Object.keys(data).length > 0);
export const entryQuery = z.strictObject({
  clientId: z.string().min(1).optional(),
  from: z.iso.date().optional(),
  to: z.iso.date().optional(),
  q: z.string().trim().max(254).optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
}).refine(({ from, to }) => !from || !to || from <= to, "Invalid date range.");

export type EntryFields = z.infer<typeof entryFields>;
export type EntryQuery = z.infer<typeof entryQuery>;
export type Entry = EntryFields & { id: string; clientName: string };
