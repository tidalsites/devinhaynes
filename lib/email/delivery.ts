import type { TContactSchema } from "@/lib/schemas/contact";

export function contactEndpoint(value?: string): URL | null {
  if (!value || !URL.canParse(value)) return null;
  const endpoint = new URL(value);
  if (endpoint.protocol !== "https:" || endpoint.username || endpoint.password) return null;
  return endpoint;
}

export async function deliverContact(
  endpoint: URL,
  message: TContactSchema,
  post: typeof fetch = fetch,
): Promise<boolean> {
  try {
    const response = await post(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(message),
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    await response.body?.cancel();
    return response.ok;
  } catch {
    return false;
  }
}
