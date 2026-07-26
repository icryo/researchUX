import assert from "node:assert/strict";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("renders the chatbot workspace shell", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>Chatbot Workspace UI<\/title>/i);
  assert.match(html, /DIALOGUE SYSTEM/);
  assert.match(html, /Start a new session/i);
  assert.match(html, /Enter a message or command/);
});

test("ships without prototype or starter identity", async () => {
  const response = await render();
  const html = await response.text();

  assert.doesNotMatch(html, /\bORA\b/);
  assert.doesNotMatch(html, /vinext-starter|codex-preview|react-loading-skeleton/i);
  assert.doesNotMatch(html, /signin-with-chatgpt/i);
});
