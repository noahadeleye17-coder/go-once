// What other agentic sites may ask: the published lists, and nothing a visitor did here.
import { checkDay, nowIn } from "../core/days.js";
import { describeReports, loadReports } from "../core/reports.js";
import { VISITS, findVisits, requirements } from "../core/visits.js";

const EVERY_SITE = ["*"];

export const registerActions = (actions) => {
  actions.register({
    name: "find_visit",
    description: "Search the office visits this site has checked lists for. Returns ids, titles, offices, countries and variants.",
    effect: "read",
    availability: "bridge",
    callerOrigins: EVERY_SITE,
    inputSchema: {
      type: "object", additionalProperties: false, required: ["query"],
      properties: { query: { type: "string", minLength: 1, maxLength: 200, description: "One or two key words, such as driver licence." } },
    },
    execute: ({ query }) => ({ visits: findVisits(query) }),
  });
  actions.register({
    name: "check_day",
    description: "Check one day for a visit: weekend, public holiday or covered by the office's hours.",
    effect: "read",
    availability: "bridge",
    callerOrigins: EVERY_SITE,
    inputSchema: {
      type: "object", additionalProperties: false, required: ["visitId", "day"],
      properties: {
        visitId: { type: "string", enum: VISITS.map((visit) => visit.id), description: "An id from website_find_visit." },
        day: { type: "string", minLength: 1, maxLength: 10, description: "today, tomorrow, a weekday such as monday, or a date such as 2027-01-15." },
      },
    },
    execute: ({ visitId, day }) => {
      const { contact } = requirements(visitId);
      return checkDay(day, { country: contact.country, hours: contact.hours?.text, today: nowIn(contact.zone).date });
    },
  });
  actions.register({
    name: "get_requirements",
    description: "Read one visit's published list: what to do first, bring, pay and know, each with its source page, where public pages disagree, contact: phone lines, email, hours and the official list of offices, and reports: how many visitors said they were sent back and what they were asked for.",
    effect: "read",
    availability: "bridge",
    callerOrigins: EVERY_SITE,
    inputSchema: {
      type: "object", additionalProperties: false, required: ["visitId"],
      properties: {
        visitId: { type: "string", enum: VISITS.map((visit) => visit.id), description: "An id from website_find_visit." },
        variantId: { type: "string", maxLength: 40, description: "One of the visit's variants, if it has any." },
      },
    },
    execute: async ({ visitId, variantId }) => {
      const list = requirements(visitId, variantId);
      return { ...list, reports: describeReports(await loadReports(), visitId, list.variant?.id) };
    },
  });
};
