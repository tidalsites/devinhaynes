import test from "node:test";
import assert from "node:assert/strict";
import { readEvents, ollamaText, readReply } from "../lib/chat/stream.ts";

function fragments(text) {
  return new ReadableStream({start(controller) {
    for (const byte of new TextEncoder().encode(text)) controller.enqueue(Uint8Array.of(byte));
    controller.close();
  }});
}

test("UTF-8 and JSON boundaries may split anywhere", async () => {
  const events = readEvents(fragments('{"delta":"🌊"}\n{"done":true}\n'));
  assert.deepEqual(await Array.fromAsync(events), [{delta:"🌊"},{done:true}]);
});

test("Ollama streams only answer text, including split escapes", async () => {
  const text = 'Line one\n"two"';
  const events = Array.from(JSON.stringify({answer:text}), content => ({message:{content,thinking:"private"},done:false}));
  const chunks = await Array.fromAsync(ollamaText([...events,{done:true,message:{content:""}}]));
  assert.ok(chunks.length > 1);
  assert.equal(chunks.join(""),text);
  await assert.rejects(Array.fromAsync(ollamaText(events)));
  await assert.rejects(Array.fromAsync(ollamaText([{done:true,message:{content:"not JSON"}}])));
});

test("interrupted and failed replies cannot become conversation history", async () => {
  const part = '{"delta":"Hello"}\n';
  for (const suffix of ['', '{"error":"Offline"}\n', '{"done":']) {
    await assert.rejects(readReply(fragments(part + suffix), () => {}));
  }
  assert.equal(await readReply(fragments(part + '{"done":true}\n'), () => {}), 'Hello');
});
