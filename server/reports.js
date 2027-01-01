// Takes in visitors' reports and gives out the counts. Nobody can read a single report from here.
import { cleanReport, countReports } from "../public/core/reports.js";
import { visitorCode } from "./visitor.js";

export const LIMITS = { perVisitor: 5, perSite: 50, kept: 5000, tries: 4 };

/**
 * store.read() gives { reports, tag } and store.write(reports, tag) gives false if someone
 * else wrote in between. cache keeps the counts for a while, so most visits never touch the store.
 */
export function makeReports({ store, cache, counter, origin, secret, now = () => new Date(), log = console }) {
  const answer = (status, body, headers = {}) => Response.json(body, { status, headers: { "Access-Control-Allow-Origin": "*", "Cache-Control": "no-store", ...headers } });

  async function get() {
    try {
      let totals = await cache.get("totals");
      if (!totals) {
        totals = countReports((await store.read()).reports);
        await cache.set("totals", totals, { ttl: 900 });
      }
      return answer(200, { totals });
    } catch (error) {
      log.error(`Reports could not be read: ${error.name}`);
      return answer(503, { reason: "The reports couldn't be loaded." });
    }
  }

  async function post(request) {
    if (request.headers.get("origin") !== origin) return answer(403, { reason: "Reports are only taken on Go Once." });
    const text = await request.text();
    let report = null;
    try { report = text.length < 2000 ? cleanReport(JSON.parse(text)) : null; } catch { /* Not JSON: refused below. */ }
    if (!report) return answer(400, { reason: "That report isn't complete." });

    const time = now().toISOString();
    const day = time.slice(0, 10);
    const visitor = visitorCode(request, secret, day);
    if (await counter(`report:${visitor}:${report.visitId}`, 86_400) > 1) return answer(429, { reason: "You've already reported this visit today. Thank you." });
    if (await counter(`reports:${visitor}`, 86_400) > LIMITS.perVisitor || await counter(`reports:${day}`, 86_400) > LIMITS.perSite) return answer(429, { reason: "We can't take more reports today. Please come back tomorrow." });

    try {
      for (let i = 0; i < LIMITS.tries; i += 1) {
        const { reports, tag } = await store.read();
        const next = [...reports, { ...report, month: time.slice(0, 7) }].slice(-LIMITS.kept);
        if (!await store.write(next, tag)) continue;
        const totals = countReports(next);
        await cache.set("totals", totals, { ttl: 900 });
        return answer(200, { totals });
      }
    } catch (error) {
      log.error(`A report could not be saved: ${error.name}`);
    }
    return answer(503, { reason: "We couldn't save it just now. Try again in a minute." });
  }

  return { get, post };
}
