// Reads public pages and pasted posts, and keeps only exact sentences from them.
// Plain code picks the sentences. No AI writes or rewords a finding.

import { nowIn, openNow } from "./days.js";

const READER = "https://r.jina.ai/";
const MAP = "https://nominatim.openstreetmap.org/search";

const KINDS = [
  ["time", /\b\d+\s*(?:-|–|to)\s*\d+\s*(?:working |business )?(?:days|weeks|months)\b/i],
  ["pay", /(?:[₦$£€₹]|\b(?:NGN|USD|GHS|KES|naira|fees?|cost|costs|payment|pay|free of charge|money order)\b)/i],
  ["hours", /\b(?:opening hours|open from|opens at|closes at|closed on|mondays?|weekdays?|saturdays?|\d{1,2}(?::\d{2})?\s?(?:am|pm|a\.m\.|p\.m\.))\b/i],
  ["bring", /\b(?:bring|original|originals|photocop(?:y|ies)|documents? required|required documents?|you (?:will|must) need|must (?:present|provide|have)|proof of|passport photo(?:graph)?s?|certificate|receipt|slip)\b/i],
  ["before", /\b(?:appointment|book(?:ing)? (?:a|an|your|online)|apply online|fill (?:in|out)?|print|download|register online|pre-enrol)/i],
  ["warning", /\b(?:network (?:is )?(?:down|failure|issue)|no network|strike|not (?:be )?(?:attended|accepted|working)|come back|queue|suspended|public holiday)\b/i],
];

/** Refuse anything that is not a normal public web address. */
export function checkUrl(input) {
  let url;
  try {
    url = new URL(/^[a-z]+:\/\//i.test(input.trim()) ? input.trim() : `https://${input.trim()}`);
  } catch {
    return { ok: false, reason: "That doesn't look like a web address." };
  }
  const host = url.hostname;
  const isPrivate = !host.includes(".") || host.startsWith("[") || /^[\d.]+$/.test(host) || /\.(local|internal|localhost|test)$/i.test(host);
  if (url.protocol !== "https:" && url.protocol !== "http:") return { ok: false, reason: "Only web pages can be read." };
  if (isPrivate || url.username || url.password) return { ok: false, reason: "Only public web pages can be read." };
  return { ok: true, url: url.href, host: host.replace(/^www\./, "") };
}

/** Short, whole sentences or lines, cleaned of markdown and links. */
export function sentences(text) {
  return text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_`#>|]+/g, " ")
    .split(/\n+|(?<=[.!?])\s+(?=[A-Z₦$])|(?<=[A-Za-z]{2}[.!?])(?=[A-Z][a-z])/)
    .map((line) => line.replace(/\s+/g, " ").replace(/^[-•\d.)\s]+(?=[A-Za-z])/, "").trim())
    .filter((line) => line.length >= 15 && line.length <= 260);
}

/** Split a page into its sections, so each sentence can say which heading it was under. */
function sections(text) {
  const list = [{ under: "", body: [] }];
  for (const line of text.split("\n")) {
    const heading = line.match(/^#{1,6}\s+(.*)/)?.[1].replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*_`]/g, "").trim();
    if (heading) list.push({ under: heading.slice(0, 90), body: [] });
    else list.at(-1).body.push(line);
  }
  return list.map(({ under, body }) => ({ under, lines: sentences(body.join("\n")) }));
}

/** Pick the lines that matter for a visit. At most `limit`, a few of each kind. */
export function pickFindings(text, limit = 16) {
  const seen = new Set();
  const counts = {};
  const found = [];
  for (const { under, lines } of sections(text)) {
    for (const line of lines) {
      const key = line.toLowerCase();
      const kind = KINDS.find(([, pattern]) => pattern.test(line))?.[0];
      if (!kind || seen.has(key) || (counts[kind] ?? 0) >= 5) continue;
      seen.add(key);
      counts[kind] = (counts[kind] ?? 0) + 1;
      found.push({ kind, quote: line, under });
      if (found.length >= limit) return found;
    }
  }
  return found;
}

/** True only when the quote really is in the text, ignoring spacing and case. */
export function quoteIsIn(quote, text) {
  const flat = (value) => value.toLowerCase().replace(/\s+/g, " ").trim();
  return flat(quote).length >= 8 && sentences(text).some((line) => flat(line).includes(flat(quote)));
}

/** Read one public page through Jina Reader, which turns web pages into text. */
export async function readPage(input, { fetcher = globalThis.fetch } = {}) {
  const checked = checkUrl(input);
  if (!checked.ok) return checked;
  let response;
  try {
    response = await fetcher(READER + checked.url, { headers: { Accept: "text/plain" }, signal: AbortSignal.timeout(25000) });
  } catch {
    return { ok: false, reason: `${checked.host} could not be reached just now. Open the page yourself and paste what it says.` };
  }
  if (response.status === 429) return { ok: false, reason: "Too many pages were read just now. Wait a minute and try again." };
  if (!response.ok) return { ok: false, reason: `${checked.host} could not be read (error ${response.status}). Open the page yourself and paste what it says.` };
  const text = (await response.text()).slice(0, 200000);
  // The reader answers 200 even when the page itself failed, and says so in its first lines.
  const failed = text.slice(0, 1500).match(/^Warning: Target URL returned error (\d{3})/m);
  if (failed) return { ok: false, reason: failed[1] === "404" ? `${checked.host} has no page at that address. Check the link.` : `${checked.host} refused to show that page (error ${failed[1]}). Open it yourself and paste what it says.` };
  const findings = pickFindings(text);
  return { ok: true, url: checked.url, host: checked.host, readAt: new Date().toISOString(), text, findings };
}

/** Look a place up on OpenStreetMap: address, and hours, phone and website if listed. country: a two-letter code to stay inside. */
export async function findPlaces(query, { fetcher = globalThis.fetch, country, now = nowIn() } = {}) {
  const words = query.trim().slice(0, 120);
  if (words.length < 3) return { ok: false, reason: "Type the name of the place and the town." };
  const url = `${MAP}?${new URLSearchParams({ q: words, format: "jsonv2", extratags: "1", limit: "5", ...(country ? { countrycodes: country.toLowerCase() } : {}) })}`;
  let rows;
  try {
    const response = await fetcher(url, { signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error(String(response.status));
    rows = await response.json();
  } catch {
    return { ok: false, reason: "The map could not be reached just now. Try again in a minute." };
  }
  const tag = (row, ...names) => names.map((name) => row.extratags?.[name]).find(Boolean) ?? null;
  // Anyone can edit the map, so a link must be a real web link before the page shows it.
  const site = (value) => (/^https?:\/\//i.test(value ?? "") ? value : null);
  return {
    ok: true,
    places: rows.map((row) => ({
      name: row.name || row.display_name.split(",")[0],
      address: row.display_name,
      hours: tag(row, "opening_hours"),
      // By this device's clock, so it is right for a place near the visitor.
      openNow: openNow(tag(row, "opening_hours"), now)?.words ?? null,
      phone: tag(row, "phone", "contact:phone"),
      website: site(tag(row, "website", "contact:website")),
      map: `https://www.openstreetmap.org/${row.osm_type}/${row.osm_id}`,
      directions: row.lat && row.lon ? `https://www.google.com/maps/dir/?api=1&destination=${row.lat},${row.lon}` : null,
    })),
  };
}
