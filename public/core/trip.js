// The one trip on the page. The page's buttons and the agents both use this object,
// so they follow the same rules.
import { VISITS, findVisits, requirements } from "./visits.js";
import { checkUrl, findPlaces, pickFindings, quoteIsIn, readPage } from "./reader.js";

const KEY = "go-once-trip";

export class Trip extends EventTarget {
  constructor({ storage = null, fetcher } = {}) {
    super();
    this.storage = storage;
    this.fetcher = fetcher;
    this.texts = new Map();
    this.state = { visitId: null, variantId: null, ticked: [], findings: [], lookups: false };
    try {
      const saved = JSON.parse(storage?.getItem(KEY) ?? "null");
      if (saved && VISITS.some((visit) => visit.id === saved.visitId)) this.state = { ...this.state, ...saved, lookups: false };
    } catch { /* A blocked or broken store just means a fresh start. */ }
  }

  change(part) {
    this.state = { ...this.state, ...part };
    try { this.storage?.setItem(KEY, JSON.stringify(this.state)); } catch { /* Keep going without saving. */ }
    this.dispatchEvent(new Event("change"));
  }

  search(query) { return findVisits(query); }

  open(visitId, variantId) {
    const visit = VISITS.find((entry) => entry.id === visitId);
    if (!visit) return { ok: false, reason: "We don't have a list for that visit yet." };
    if (variantId && !visit.variants.some((entry) => entry.id === variantId)) return { ok: false, reason: "That choice doesn't belong to this visit." };
    const same = this.state.visitId === visitId;
    const next = variantId ?? (same ? this.state.variantId : null) ?? visit.variants[0]?.id ?? null;
    const keep = same && next === this.state.variantId;
    this.change({ visitId, variantId: next, ticked: keep ? this.state.ticked : [], findings: same ? this.state.findings : [] });
    return { ok: true, trip: this.read() };
  }

  close() { this.change({ visitId: null, variantId: null, ticked: [], findings: [] }); }

  tick(itemId, ready) {
    const trip = this.read();
    const item = trip.items?.find((entry) => entry.id === itemId);
    if (!item) return { ok: false, reason: "That item isn't on this list." };
    const ticked = this.state.ticked.filter((id) => id !== itemId);
    if (ready) ticked.push(itemId);
    this.change({ ticked });
    return { ok: true, trip: this.read() };
  }

  /** What is on the page now. "left" counts only things you must do, bring or pay. */
  read() {
    const list = requirements(this.state.visitId, this.state.variantId);
    if (!list) return { open: false, visits: findVisits(), lookupsAllowed: this.state.lookups };
    const items = list.items.map((item) => ({ ...item, ready: this.state.ticked.includes(item.id) }));
    const needed = items.filter((item) => !item.optional && item.kind !== "know");
    const left = needed.filter((item) => !item.ready);
    return {
      open: true, ...list, items,
      needed: needed.length, left: left.length, leftLabels: left.map((item) => item.label),
      findings: this.state.findings.map((entry) => ({ ...entry })),
      lookupsAllowed: this.state.lookups,
    };
  }

  allowLookups(allowed) { this.change({ lookups: Boolean(allowed) }); }

  async readPage(url) {
    if (!this.state.lookups) return { ok: false, reason: NEEDS_OK };
    const page = await readPage(url, { fetcher: this.fetcher });
    if (!page.ok) return page;
    this.texts.set(page.url, { text: page.text, from: page.host, type: "page", readAt: page.readAt });
    const { text, ...rest } = page;
    return { ...rest, note: page.findings.length ? "Exact sentences from the page." : "The page opened, but we found nothing about documents, fees or hours." };
  }

  async findPlaces(query) {
    if (!this.state.lookups) return { ok: false, reason: NEEDS_OK };
    return findPlaces(query, { fetcher: this.fetcher });
  }

  /** A post or message the visitor pasted. It stays in this browser unless they chat about it. */
  readPasted(text, from = "") {
    const clean = text.trim().slice(0, 20000);
    if (clean.length < 15) return { ok: false, reason: "Paste the whole post or message." };
    const key = `pasted:${Date.now()}`;
    const link = from ? checkUrl(from) : null;
    const name = link?.ok ? link.host : "a post you pasted";
    this.texts.set(key, { text: clean, from: name, type: "post", readAt: new Date().toISOString() });
    return { ok: true, url: key, host: name, findings: pickFindings(clean) };
  }

  /** Keep a sentence on the list. Code checks that it really is in what we read. */
  keep(url, quote) {
    if (!this.state.visitId) return { ok: false, reason: "Open a visit first." };
    const source = this.texts.get(url);
    if (!source) return { ok: false, reason: "Read that page first." };
    if (!quoteIsIn(quote, source.text)) return { ok: false, reason: "Those words are not on that page, so they were not added." };
    if (this.state.findings.some((entry) => entry.quote === quote && entry.url === url)) return { ok: true, trip: this.read() };
    const entry = { quote, url, from: source.from, type: source.type, readAt: source.readAt };
    this.change({ findings: [...this.state.findings, entry].slice(-20) });
    return { ok: true, trip: this.read() };
  }

  drop(index) { this.change({ findings: this.state.findings.filter((_, at) => at !== index) }); }

  /** The list as a plain message to send on WhatsApp or print. */
  asMessage() {
    const trip = this.read();
    if (!trip.open) return "";
    const block = (title, kind) => {
      const rows = trip.items.filter((item) => item.kind === kind);
      return rows.length ? [`*${title}*`, ...rows.map((item) => `${item.ready ? "✅" : "▫️"} ${item.label}${item.optional ? " (optional)" : ""}`), ""] : [];
    };
    return [
      `${trip.title} (${trip.office})${trip.variant ? `: ${trip.variant.label}` : ""}`, "",
      ...block("Before you leave", "before"), ...block("Bring", "bring"), ...block("Money", "pay"), ...block("Good to know", "know"),
      ...trip.disagreements.map((entry) => `⚠️ Pages disagree on: ${entry.topic}. ${entry.advice}`),
      ...trip.unknowns.map((entry) => `❓ ${entry}`),
    ].join("\n").trim();
  }
}

const NEEDS_OK = "The visitor has not allowed page checks yet. Ask them to turn on \"Let it check public pages\" on this page.";

const store = () => { try { return globalThis.localStorage ?? null; } catch { return null; } };

/** The page's own trip. Node tests make their own. */
export const trip = new Trip({ storage: typeof window === "undefined" ? null : store() });
