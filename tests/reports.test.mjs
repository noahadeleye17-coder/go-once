import assert from "node:assert/strict";
import test from "node:test";
import { cleanReport, countReports, describeReports } from "../public/core/reports.js";
import { LIMITS, makeReports } from "../server/reports.js";
import { Trip } from "../public/core/trip.js";

const origin = "https://site.example";
const good = { visitId: "ng-licence", variantId: "first", outcome: "back", codes: ["copies", "network"] };

function setup({ clashes = 0 } = {}) {
  let saved = [], tag = 0, reads = 0;
  const counts = new Map(), kept = new Map();
  const api = makeReports({
    origin, secret: "s", log: { error() {} },
    cache: { get: async (key) => kept.get(key), set: async (key, value) => void kept.set(key, value) },
    counter: async (name) => { counts.set(name, (counts.get(name) ?? 0) + 1); return counts.get(name); },
    store: {
      read: async () => { reads += 1; return { reports: saved, tag }; },
      write: async (next, seen) => { if (clashes-- > 0 || seen !== tag) return false; saved = next; tag += 1; return true; },
    },
  });
  const send = (body, headers = {}) => api.post(new Request(origin, { method: "POST", headers: { origin, "x-real-ip": "1.1.1.1", ...headers }, body: typeof body === "string" ? body : JSON.stringify(body) }));
  return { api, send, saved: () => saved, reads: () => reads };
}

test("only our own choices get in", () => {
  assert.deepEqual(cleanReport(good), good);
  for (const change of [{ visitId: "moon" }, { variantId: "pilot" }, { variantId: null }, { outcome: "toString" }, { codes: ["call 0800 SPAM"] }, { codes: ["constructor"] }, { codes: "copies" }]) assert.equal(cleanReport({ ...good, ...change }), null, JSON.stringify(change));
  assert.deepEqual(Object.keys(cleanReport({ ...good, name: "Ada" })), ["visitId", "variantId", "outcome", "codes"]);
});

test("counts stay with their own list", () => {
  const totals = countReports([{ ...good, month: "2027-01" }, { ...good, outcome: "done", codes: ["copies"], month: "2027-02" }, { ...good, variantId: "renew", month: "2027-01" }]);
  const first = describeReports(totals, "ng-licence", "first");
  assert.equal(first.people, 2);
  assert.equal(first.sentBack, 1);
  assert.equal(first.latest, "2027-02");
  assert.deepEqual(first.askedFor, [{ label: "Photocopies", people: 2 }]);
  assert.equal(describeReports(totals, "doctor").people, 0);
  assert.equal(describeReports(null, "doctor"), null);
});

test("a report is saved with its month and nothing about the visitor", async () => {
  const { send, saved, api } = setup();
  const reply = await send({ ...good, name: "Ada" });
  assert.equal(reply.status, 200);
  assert.deepEqual(Object.keys(saved()[0]), ["visitId", "variantId", "outcome", "codes", "month"]);
  assert.equal((await (await api.get()).json()).totals["ng-licence|first"].people, 1);
});

test("one person can't flood a list", async () => {
  const { send, saved } = setup();
  await send(good);
  assert.equal((await send(good)).status, 429);
  for (const visitId of ["doctor", "schengen", "uk-gp", "us-blood", "uk-hospital", "ca-sin"]) await send({ ...good, visitId, variantId: null });
  assert.ok(saved().length <= LIMITS.perVisitor);
  assert.equal((await send(good, { origin: "https://other.example" })).status, 403);
  assert.equal((await send("not json", { "x-real-ip": "2.2.2.2" })).status, 400);
});

test("two people at the same moment both count", async () => {
  const { send, saved } = setup({ clashes: 2 });
  assert.equal((await send(good)).status, 200);
  assert.equal(saved().length, 1);
  assert.equal((await setup({ clashes: 9 }).send(good)).status, 503);
});

test("counts are kept for a while, so visits don't wear out the store", async () => {
  const { api, reads } = setup();
  for (let i = 0; i < 5; i += 1) await api.get();
  assert.equal(reads(), 1);
});

test("if the reports can't be reached, the list still works", async () => {
  const trip = new Trip({ fetcher: async () => { throw new Error("offline"); } });
  await trip.loadReports();
  trip.open("doctor");
  assert.equal(trip.read().reports, null);
  assert.equal((await trip.report("done", [])).ok, false);
});
