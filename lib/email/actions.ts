"use server";

import { ContactSchema } from "@/lib/schemas/contact";
import { rateLimit } from "@/lib/rate-limit";
import { contactEndpoint, deliverContact } from "./delivery";

export async function sendContact(formData: unknown) {
  const endpoint = contactEndpoint(process.env.CONTACT_WEBHOOK_URL);
  const message = ContactSchema.safeParse(formData);
  if (!endpoint || !message.success) return false;
  if (!rateLimit("contact", { limit: 10 }).success) return false;
  return deliverContact(endpoint, message.data);
}
