import test from "node:test";
import assert from "node:assert/strict";
import { contactEndpoint, deliverContact } from "../lib/email/delivery.ts";
import { ContactSchema } from "../lib/schemas/contact.ts";

const input = { name: " Reader ", email: "reader@example.org", description: " Hello " };

test("contact is disabled without a valid HTTPS endpoint", () => {
  for (const url of [undefined, "invalid", "http://example.org", "https://user@example.org"]) {
    assert.equal(contactEndpoint(url), null);
  }
});

test("contact rejects whitespace, oversized and malformed fields", () => {
  for (const fields of [{name: " "}, {name: "x".repeat(101)}, {description: " "}, {email: "bad"}]) {
    assert.equal(ContactSchema.safeParse({...input, ...fields}).success, false);
  }
});

test("only validated fields go to the endpoint; no redirects or false success", async () => {
  const endpoint = contactEndpoint("https://example.org/receive");
  const data = ContactSchema.parse({...input, extra: "discard"});
  let request;
  const success = await deliverContact(endpoint, data, async (url, options) => {
    request = {url, ...options};
    return new Response(null, {status: 202});
  });
  assert.equal(success, true);
  assert.equal(String(request.url), "https://example.org/receive");
  assert.equal(request.method, "POST");
  assert.equal(request.redirect, "error");
  assert.deepEqual(JSON.parse(request.body), {name:"Reader", email:input.email, description:"Hello"});
  assert.equal(await deliverContact(endpoint, data, async () => new Response(null, {status:503})), false);
  assert.equal(await deliverContact(endpoint, data, async () => { throw new Error("offline"); }), false);
});
