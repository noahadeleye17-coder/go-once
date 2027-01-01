// What other agentic sites may ask: the published lists, and nothing a visitor did here.
import { VISITS, findVisits, requirements } from "../core/visits.js";

const EVERY_SITE = ["*"];

export const registerActions = (actions) => {
  actions.register({
    name: "find_visit",
    description: "Search the office visits this site has checked lists for. Returns ids, titles, offices and countries.",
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
    name: "get_requirements",
    description: "Read one visit's published list: what to do first, bring, pay and know, each with its source page, and where public pages disagree.",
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
    execute: ({ visitId, variantId }) => requirements(visitId, variantId),
  });
};
