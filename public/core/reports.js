// What visitors say happened when they went. Every answer is a tap on a fixed choice:
// nobody can type, so there are no names, no adverts and nothing for an agent to be tricked by.
import { VISITS } from "./visits.js";

export const OUTCOMES = { done: "Done in one trip", back: "Sent back" };
export const ASKED = {
  copies: "Photocopies",
  photos: "Passport photos",
  originals: "Original documents",
  address: "Proof of address",
  birth: "Birth certificate",
  second_id: "A second ID",
  letter: "A letter from someone",
  form: "A different form",
  booking: "An appointment",
  print: "Printed papers, not on a phone",
};
export const TROUBLE = {
  network: "The network was down",
  queue: "I waited more than 3 hours",
  charge: "They charged more than the list says",
  closed: "It was closed",
};
const CODES = { ...ASKED, ...TROUBLE };
const slot = (visitId, variantId) => `${visitId}|${variantId ?? ""}`;

/** The report if every part is one of our choices, or null. */
export function cleanReport({ visitId, variantId = null, outcome, codes = [] } = {}) {
  const visit = VISITS.find((entry) => entry.id === visitId);
  if (!visit || !Object.hasOwn(OUTCOMES, outcome) || !Array.isArray(codes)) return null;
  if (visit.variants.length ? !visit.variants.some((entry) => entry.id === variantId) : variantId !== null) return null;
  if (codes.length > Object.keys(CODES).length || !codes.every((code) => typeof code === "string" && Object.hasOwn(CODES, code))) return null;
  return { visitId, variantId, outcome, codes: [...new Set(codes)] };
}

/** Counts for each list, from every report. */
export function countReports(reports) {
  const totals = {};
  for (const entry of reports) {
    const report = cleanReport(entry);
    if (!report) continue;
    const total = (totals[slot(report.visitId, report.variantId)] ??= { people: 0, sentBack: 0, codes: {}, latest: "" });
    total.people += 1;
    if (report.outcome === "back") total.sentBack += 1;
    for (const code of report.codes) total.codes[code] = (total.codes[code] ?? 0) + 1;
    if (entry.month > total.latest) total.latest = entry.month;
  }
  return totals;
}

/** One list's counts in words, most common first. Null when the counts never arrived. */
export function describeReports(totals, visitId, variantId) {
  if (!totals) return null;
  const total = totals[slot(visitId, variantId)] ?? { people: 0, sentBack: 0, codes: {}, latest: "" };
  const said = (choices) => Object.entries(choices)
    .filter(([code]) => total.codes[code])
    .map(([code, label]) => ({ label, people: total.codes[code] }))
    .sort((a, b) => b.people - a.people);
  return { people: total.people, sentBack: total.sentBack, latest: total.latest, askedFor: said(ASKED), trouble: said(TROUBLE), note: "From visitors, not the office. Nobody checked it." };
}

const ADDRESS = new URL("../api/v1/reports", import.meta.url).href;

export async function loadReports(fetcher = fetch) {
  try {
    const reply = await fetcher(ADDRESS);
    return reply.ok ? (await reply.json()).totals : null;
  } catch { return null; }
}

export async function sendReport(report, fetcher = fetch) {
  const failed = { ok: false, reason: "We couldn't send it. Check your connection and try again." };
  try {
    const reply = await fetcher(ADDRESS, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(report) });
    const body = await reply.json();
    return reply.ok ? { ok: true, totals: body.totals } : { ok: false, reason: body.reason ?? failed.reason };
  } catch { return failed; }
}
