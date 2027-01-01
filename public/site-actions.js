// The page's own functions, offered to the agents as website_* tools.
// Each one calls the same Trip object the page's buttons use.
import { trip } from "./core/trip.js";
import { describeReports } from "./core/reports.js";
import { checkDay, nowIn } from "./core/days.js";
import { VISITS, requirements } from "./core/visits.js";

const object = (properties = {}, required = []) => ({ type: "object", additionalProperties: false, properties, required });
const text = (description, maxLength = 200) => ({ type: "string", minLength: 1, maxLength, description });

const ACTIONS = [
  {
    name: "find_visit",
    description: "Search the office visits this site has checked lists for. Returns ids, titles, offices, countries and variants. match is the variant the words point to. An empty list means there is no checked list for it.",
    effect: "read",
    inputSchema: object({ query: text("What the visitor wants to do or where, such as renew driver's licence. Use one or two key words.") }, ["query"]),
    execute: ({ query }) => ({ visits: trip.search(query) }),
  },
  {
    name: "get_trip",
    description: "Read the list open on the page: what to do before leaving, bring, pay and know, each with its source, what is ready, what is left, where pages disagree, what is not confirmed, contact: phone lines, email, hours and the official list of offices, day: the day they are going and if the office may be closed, place: the office they chose, kept findings, and reports: what visitors said happened when they went. Call it before answering about the list.",
    effect: "read",
    inputSchema: object(),
    execute: () => trip.read(),
  },
  {
    name: "open_visit",
    description: "Open a visit's list on the page, or switch its choice, such as adult or child. Returns the whole list. Each list keeps its own ticks.",
    effect: "write",
    inputSchema: object({
      visitId: { type: "string", enum: VISITS.map((visit) => visit.id), description: "An id from website_find_visit." },
      variantId: text("One of the visit's variants, when it has any. Leave it out if the visitor has not said.", 40),
    }, ["visitId"]),
    execute: ({ visitId, variantId }) => trip.open(visitId, variantId),
  },
  {
    name: "set_ready",
    description: "Tick or untick one item on the open list, only when the visitor says they have or have done it, or that they don't.",
    effect: "write",
    inputSchema: object({ itemId: text("The item's id from website_get_trip.", 40), ready: { type: "boolean", description: "True when it is ready." } }, ["itemId", "ready"]),
    execute: ({ itemId, ready }) => trip.tick(itemId, ready),
  },
  {
    name: "set_brand",
    description: "Choose the visitor's own bank or phone network on the open list, when contact.brands is there. The list then shows that one's helpline and branches. Returns contact.",
    effect: "write",
    inputSchema: object({ name: text("A name from contact.brands.options.", 40) }, ["name"]),
    execute: ({ name }) => trip.setBrand(name),
  },
  {
    name: "set_day",
    description: "Set the day the visitor is going on the open list. Returns if it is a weekend, a public holiday or a day the office's hours cover.",
    effect: "write",
    inputSchema: object({ day: text("The visitor's own word: today, tomorrow, a weekday such as monday, or a date such as 2027-01-15. The site works out the date.", 10) }, ["day"]),
    execute: ({ day }) => trip.setDay(day),
  },
  {
    name: "check_day",
    description: "Check one day for a visit without changing the page: weekend, public holiday or covered by the office's hours.",
    effect: "read",
    inputSchema: object({
      visitId: { type: "string", enum: VISITS.map((visit) => visit.id), description: "An id from website_find_visit." },
      day: text("today, tomorrow, a weekday such as monday, or a date such as 2027-01-15.", 10),
    }, ["visitId", "day"]),
    execute: ({ visitId, day }) => {
      const { contact } = requirements(visitId);
      return checkDay(day, { country: contact.country, hours: contact.hours?.text, today: nowIn(contact.zone).date });
    },
  },
  {
    name: "get_requirements",
    description: "Read one visit's published list and who to contact, without opening it on the page. Use it when another site asks, or to compare two visits.",
    effect: "read",
    inputSchema: object({
      visitId: { type: "string", enum: VISITS.map((visit) => visit.id), description: "An id from website_find_visit." },
      variantId: text("One of the visit's variants, if it has any.", 40),
    }, ["visitId"]),
    execute: ({ visitId, variantId }) => {
      const list = requirements(visitId, variantId);
      return { ...list, reports: describeReports(trip.totals, visitId, list.variant?.id) };
    },
  },
  {
    name: "find_place",
    description: "Look up a real office, bank or clinic on OpenStreetMap. Returns addresses, directions, and opening hours, openNow, phone and website only where the map has them. Needs the visitor's permission on the page.",
    effect: "read",
    inputSchema: object({ query: text("The place and town, such as NIMC Akure.", 120) }, ["query"]),
    execute: ({ query }) => trip.findPlaces(query),
  },
  {
    name: "read_public_page",
    description: "Read one public web page and return exact sentences about documents, fees, hours and appointments. Needs the visitor's permission on the page. It cannot read pages that need a login.",
    effect: "read",
    inputSchema: object({ url: text("The full web address. Use only an address the visitor gave, a source from the list, or a website from website_find_place.", 500) }, ["url"]),
    execute: ({ url }) => trip.readPage(url),
  },
  {
    name: "keep_finding",
    description: "Add one exact sentence from a page you just read to the visitor's list. The site checks that the words are really on that page and refuses them if not.",
    effect: "write",
    inputSchema: object({ url: text("The url website_read_public_page returned.", 500), quote: text("The sentence, word for word.", 260) }, ["url", "quote"]),
    execute: ({ url, quote }) => trip.keep(url, quote),
  },
];

export const registerActions = (actions) => ACTIONS.forEach((action) => actions.register(action));
