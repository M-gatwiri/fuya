import { z } from "zod";

const text = (limit: number) => z.string().trim().max(limit).nullish();
export const clientFields = z.strictObject({
  name: z.string().trim().min(1, "Enter a client or company name.").max(160),
  website: z.string().trim().max(2048).pipe(z.union([z.literal(""), z.httpUrl()])).nullish(),
  contactName: text(120),
  email: z.string().trim().max(254).pipe(z.union([z.literal(""), z.email()])).nullish(),
  phone: text(50),
  address: text(500),
  notes: text(5000),
  reportDay: z.number().int().min(1).max(31).nullish(),
});

export const clientPatch = clientFields.partial().extend({
  archived: z.boolean().optional(),
}).refine(value => Object.keys(value).length > 0, "Provide a client field.");

export type ClientFields = z.infer<typeof clientFields>;
export type ClientPatch = z.infer<typeof clientPatch>;
export type Client = ClientFields & { id: string; archivedAt: string | null };
export type DirectoryRow = Pick<Client, "id" | "name" | "website" | "reportDay" | "archivedAt"> & {
  entryCount: number;
};
