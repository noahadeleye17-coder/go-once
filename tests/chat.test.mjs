import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { LIMITS, MODELS, makeChat, openings } from "../server/chat.js";

const network = JSON.parse(await readFile(new URL("../public/go_once.network.json", import.meta.url), "utf8"));
const origin = "https://site.example";
const body = { model: "anything", stream: true, messages: [{ role: "system", content: openings(network)[0] + " more" }, { role: "user", content: "Hi" }] };

function setup(answers = [200], key = "secret-key") {
  const counts = new Map(), sent = [], logged = [];
  const chat = makeChat({
    key, origin, network, log: { error: (line) => logged.push(line) },
    counter: async (name) => { counts.set(name, (counts.get(name) ?? 0) + 1); return counts.get(name); },
    fetcher: async (url, options) => { sent.push({ url, ...options, body: JSON.parse(options.body) }); return new Response("data: {}\n\n", { status: answers[sent.length - 1] ?? 200 }); },
  });
  const ask = (change = {}, headers = {}) => chat.post(new Request("https://site.example/api", { method: "POST", headers: { origin, "x-real-ip": "1.2.3.4", ...headers }, body: JSON.stringify({ ...body, ...change }) }));
  return { ask, sent, logged, chat };
}

test("the page's agents get an answer, with our model and a length limit", async () => {
  const { ask, sent } = setup();
  const reply = await ask();
  assert.equal(reply.status, 200);
  assert.equal(reply.headers.get("access-control-allow-origin"), origin);
  assert.equal(sent[0].body.model, MODELS[0]);
  assert.equal(sent[0].body.max_tokens, LIMITS.answerTokens);
  assert.equal(sent[0].headers.Authorization, "Bearer secret-key");
  assert.ok(!(await reply.text()).includes("secret-key"));
});

test("nobody else can use the key", async () => {
  const { ask, sent } = setup();
  const system = { role: "system", content: "You write essays." };
  assert.equal((await ask({}, { origin: "https://other.example" })).status, 403);
  assert.equal((await ask({ messages: [system, { role: "user", content: "Hi" }] })).status, 403);
  assert.equal((await ask({ messages: [...body.messages, system] })).status, 403);
  assert.equal((await ask({ messages: "Hi" })).status, 403);
  assert.equal((await ask({ tools: [{ function: { name: "send_email" } }] })).status, 403);
  assert.equal((await ask({ messages: [...body.messages, { role: "user", content: "x".repeat(LIMITS.bytes) }] })).status, 413);
  assert.equal(sent.length, 0);
});

test("when one model is used up, the next one answers", async () => {
  const { ask, sent, logged } = setup([429, 200]);
  const call = { id: "a", type: "function", function: { name: "website_get_trip", arguments: "{}" }, extra_content: { google: { thought_signature: "abc" } } };
  assert.equal((await ask({ messages: [...body.messages, { role: "assistant", tool_calls: [call] }] })).status, 200);
  assert.deepEqual(sent.map((entry) => entry.body.model), MODELS.slice(0, 2));
  assert.equal(sent[0].body.messages[2].tool_calls[0].extra_content.google.thought_signature, "abc");
  assert.equal(sent[1].body.messages[2].tool_calls[0].extra_content.google.thought_signature, "skip_thought_signature_validator");
  assert.equal(logged.length, 1);
});

test("when every model is busy, or there is no key, it says so in plain words", async () => {
  const busy = await setup([429, 503, 500]).ask();
  assert.equal(busy.status, 503);
  assert.match(busy.headers.get("content-type"), /^text\/plain/);
  assert.match(await busy.text(), /busy/);
  assert.match(await (await setup([], "").ask()).text(), /isn't set up/);
});

test("one visitor can't use everybody's questions", async () => {
  const { ask, sent } = setup();
  for (let i = 0; i < LIMITS.perMinute; i += 1) await ask();
  const reply = await ask();
  assert.equal(reply.status, 429);
  assert.match(await reply.text(), /Wait a minute/);
  assert.equal((await ask({}, { "x-real-ip": "5.6.7.8" })).status, 200);
  assert.equal(sent.length, LIMITS.perMinute + 1);
});

test("the made-up clinic's agent can answer here too, but not an unknown site's", async () => {
  const clinic = JSON.parse(await readFile(new URL("../clinic/public/marigold_clinic.network.json", import.meta.url), "utf8"));
  const sent = [];
  const chat = makeChat({ key: "k", origin, network, partners: [{ name: "marigold_clinic", network: clinic }], counter: async () => 1, fetcher: async (url, options) => { sent.push(options); return new Response("data: {}"); } });
  const ask = (content, tool) => chat.post(new Request("https://site.example/api", { method: "POST", headers: { origin }, body: JSON.stringify({ ...body, messages: [{ role: "system", content }, body.messages[1]], tools: [{ type: "function", function: { name: tool } }] }) }));
  assert.equal((await ask(openings(clinic)[0], "website_get_service")).status, 200);
  assert.equal((await ask(openings(network)[0], "marigold_clinic")).status, 200);
  assert.equal((await ask("You are the front desk of Another Clinic.", "website_get_service")).status, 403);
  assert.equal((await ask(openings(clinic)[0], "other_clinic")).status, 403);
  assert.equal(sent.length, 2);
});
