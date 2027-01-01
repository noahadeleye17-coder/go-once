// The one trip on the page. The page's buttons and the agents both use this object,
// so they follow the same rules.
import { VISITS, findVisits, requirements } from "./visits.js";
import { describeReports, loadReports, sendReport } from "./reports.js";
import { checkUrl, findPlaces, pickFindings, quoteIsIn, readPage } from "./reader.js";

const KEY = "go-once-trips";
const slot = (visitId, variantId) => `${visitId}|${variantId ?? ""}`;
const EMPTY = { ticked: [], findings: [] };

/** Keep only what has the right shape. A half-written or old store must never break the page. */
function cleanSaved(value) {
  const saved = {};
  for (const [key, entry] of Object.entries(value && typeof value === "object" ? value : {})) {
    const [visitId, variantId] = key.split("|");
    if (!requirements(visitId, variantId) || !entry || typeof entry !== "object") continue;
    saved[key] = {
      ticked: Array.isArray(entry.ticked) ? entry.ticked.filter((id) => typeof id === "string") : [],
      findings: Array.isArray(entry.findings) ? entry.findings.filter((found) => typeof found?.quote === "string" && typeof found?.url === "string") : [],
    };
  }
  return saved;
}

export class Trip extends EventTarget {
  constructor({ storage = null, fetcher } = {}) {
    super();
    this.storage = storage;
    this.fetcher = fetcher;
    this.texts = new Map();
    this.totals = null;
    this.state = { visitId: null, variantId: null, saved: {}, lookups: false };
    try { this.state.saved = cleanSaved(JSON.parse(storage?.getItem(KEY) ?? "null")); } catch { /* A blocked or broken store just means a fresh start. */ }
  }

  change(part) {
    this.state = { ...this.state, ...part };
    try { this.storage?.setItem(KEY, JSON.stringify(this.state.saved)); } catch { /* Keep going without saving. */ }
    this.dispatchEvent(new Event("change"));
  }

  /** Ticks and findings of the open list. Every list keeps its own. */
  get progress() { return this.state.saved[slot(this.state.visitId, this.state.variantId)] ?? EMPTY; }

  save(part) {
    const key = slot(this.state.visitId, this.state.variantId);
    const { [key]: _, ...others } = this.state.saved;
    this.change({ saved: { ...others, [key]: { ...this.progress, ...part } } });
  }

  search(query) { return findVisits(query); }

  open(visitId, variantId) {
    const visit = VISITS.find((entry) => entry.id === visitId);
    if (!visit) return { ok: false, reason: "We don't have a list for that visit yet." };
    if (variantId && !visit.variants.some((entry) => entry.id === variantId)) return { ok: false, reason: "That choice doesn't belong to this visit." };
    const same = this.state.visitId === visitId;
    this.change({ visitId, variantId: variantId ?? (same ? this.state.variantId : null) ?? visit.variants[0]?.id ?? null });
    return { ok: true, trip: this.read() };
  }

  close() { this.change({ visitId: null, variantId: null }); }

  /** Lists with something ticked and something left, latest first. */
  unfinished() {
    return Object.entries(this.state.saved).reverse().flatMap(([key, { ticked }]) => {
      const [visitId, variantId] = key.split("|");
      const list = requirements(visitId, variantId);
      const needed = list.items.filter(isNeeded);
      const left = needed.filter((item) => !ticked.includes(item.id)).length;
      return ticked.length && left ? [{ visitId, variantId: list.variant?.id ?? null, title: list.title, country: list.country, left }] : [];
    });
  }

  tick(itemId, ready) {
    const trip = this.read();
    if (!trip.items?.some((entry) => entry.id === itemId)) return { ok: false, reason: "That item isn't on this list." };
    const ticked = this.progress.ticked.filter((id) => id !== itemId);
    if (ready) ticked.push(itemId);
    this.save({ ticked });
    return { ok: true, trip: this.read() };
  }

  /** Untick everything on the open list. */
  reset() { this.save({ ticked: [] }); }

  /** What is on the page now. "left" counts only things you must do, bring or pay. */
  read() {
    const list = requirements(this.state.visitId, this.state.variantId);
    if (!list) return { open: false, visits: findVisits(), lookupsAllowed: this.state.lookups };
    const { ticked, findings } = this.progress;
    const items = list.items.map((item) => ({ ...item, ready: ticked.includes(item.id) }));
    const needed = items.filter(isNeeded);
    const left = needed.filter((item) => !item.ready);
    return {
      open: true, ...list, items,
      needed: needed.length, left: left.length, leftLabels: left.map((item) => item.label),
      findings: findings.map((entry) => ({ ...entry })),
      reports: describeReports(this.totals, list.id, list.variant?.id),
      lookupsAllowed: this.state.lookups,
    };
  }

  /** What other visitors said happened. The lists work without it. */
  async loadReports() {
    this.totals = await loadReports(this.fetcher);
    this.change({});
  }

  /** Say how the open visit went. */
  async report(outcome, codes) {
    const { visitId } = this.state;
    const variantId = requirements(visitId, this.state.variantId)?.variant?.id ?? null;
    const sent = await sendReport({ visitId, variantId, outcome, codes }, this.fetcher);
    if (sent.ok) { this.totals = sent.totals; this.change({}); }
    return sent;
  }

  allowLookups(allowed) { this.change({ lookups: Boolean(allowed) }); }

  async readPage(url) {
    if (!this.state.lookups) return { ok: false, reason: NEEDS_OK };
    const page = await readPage(url, { fetcher: this.fetcher });
    if (!page.ok) return page;
    this.texts.set(page.url, { text: page.text, from: page.host, type: "page", readAt: page.readAt, findings: page.findings });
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
    if (this.progress.findings.some((entry) => entry.quote === quote && entry.url === url)) return { ok: true, trip: this.read() };
    // The heading matters: one page can hold different rules for adults and children.
    const under = source.findings?.find((found) => found.quote.includes(quote) || quote.includes(found.quote))?.under;
    const entry = { quote, url, from: source.from, type: source.type, readAt: source.readAt, ...(under ? { under } : {}) };
    this.save({ findings: [...this.progress.findings, entry].slice(-20) });
    return { ok: true, trip: this.read() };
  }

  drop(index) { this.save({ findings: this.progress.findings.filter((_, at) => at !== index) }); }

  /** The list as a plain message to send on WhatsApp or print. */
  asMessage(link = "") {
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
      ...(link ? ["", link] : []),
    ].join("\n").trim();
  }
}

const isNeeded = (item) => !item.optional && item.kind !== "know";

const NEEDS_OK = "The visitor has not allowed page checks yet. Ask them to turn on \"Let it check public pages\" on this page.";

const store = () => { try { return globalThis.localStorage ?? null; } catch { return null; } };

/** The page's own trip. Node tests make their own. */
export const trip = new Trip({ storage: typeof window === "undefined" ? null : store() });
