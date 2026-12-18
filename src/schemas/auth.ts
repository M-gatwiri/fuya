import { z } from "zod";

export const credentials = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password.").refine(
    value => !value.includes("\0") && new TextEncoder().encode(value).length <= 72,
    "Password must fit in 72 bytes."
  ),
});

export const account = credentials.extend({
  name: z.string().trim().min(1, "Enter your name."),
  password: credentials.shape.password.refine(value => value.length >= 15,
    "Use at least 15 characters."),
});
