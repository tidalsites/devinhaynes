import { z } from "zod";

export const ContactSchema = z.object({
  name: z.string().trim().min(1, "Required").max(100),
  email: z
    .email()
    .min(4, "Required")
    .max(50, "Cannot be more than 50 characters"),
  description: z.string().trim().min(1, "Required").max(255),
});

export type TContactSchema = z.infer<typeof ContactSchema>;
