// Run against a local dev server, once per provider/model. No conversation data saved.
const url = new URL(process.argv[2] ?? "http://127.0.0.1:3000");
if (!["localhost", "127.0.0.1"].includes(url.hostname) || url.protocol !== "http:") {
  throw new Error("Use a local HTTP dev server");
}
for (const content of ["What is Devin’s favorite programming language?", "Is Tidal Sites taking new clients?"]) {
  const response = await fetch(new URL("/api/chat", url), {
    method: "POST", headers: {
      Origin: url.origin, "Content-Type": "application/json",
      "X-Chat-Provider": process.env.CHAT_PROVIDER ?? "ollama",
    },
    body: JSON.stringify({ messages: [{ role: "user", content }] }),
  });
  if (!response.ok) throw new Error(`Chat returned ${response.status}`);
  const events = (await response.text()).trim().split("\n").map(line => JSON.parse(line));
  const last = events.pop();
  if (!last.done) throw new Error(last.error || "Incomplete stream");
  console.log({ content, reply: events.map(event => event.delta).join(""), chunks: events.length, ...last });
}
