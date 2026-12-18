import { z } from "zod";
import { credentials } from "./auth";

export const profileFields = z.strictObject({
  name: z.string().trim().min(1, "Enter your name.").max(120),
  businessName: z.string().trim().max(160),
  email: credentials.shape.email.max(254),
  phone: z.string().trim().max(50),
  website: z.union([z.literal(""), z.httpUrl("Enter a full http or https URL.")]),
  address: z.string().trim().max(500),
  hours: z.string().trim().max(250),
  currentPassword: z.string().optional(),
});

export const profilePatch = profileFields.partial().refine(
  data => Object.keys(data).some(key => key !== "currentPassword"),
  "Provide a profile field.",
);

export type ProfileFields = z.infer<typeof profileFields>;
export type Profile = Omit<ProfileFields, "currentPassword"> & { id: string; logoUrl: string | null };
export const maxLogoBytes = 2 * 1024 * 1024;
