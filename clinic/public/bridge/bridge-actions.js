// What other agentic sites may read: the facts on the clinic's public page, and nothing else.
import { SERVICES, readDay, readService } from "../core/clinic.js";

const share = (name, description, properties, required, execute) => ({
  name, description, execute, effect: "read", availability: "bridge", callerOrigins: ["*"],
  inputSchema: { type: "object", additionalProperties: false, properties, required },
});

const ACTIONS = [
  share("get_day", "Read one day at the clinic: if it is open, its hours, which services run and when, and that day's notice. Without a date it reads today, and the result says which date today is.",
    { date: { type: "string", maxLength: 10, description: "Year, month and day, such as 2027-01-15. Leave it out for today." } }, [],
    ({ date }) => readDay(date)),
  share("get_service", "Read one service: what to bring, what is not needed, the price, how long it takes and the next days it runs, with that day's notice.",
    { serviceId: { type: "string", enum: SERVICES.map((service) => service.id), description: SERVICES.map((service) => `${service.id}: ${service.name}`).join(". ") } }, ["serviceId"],
    ({ serviceId }) => readService(serviceId)),
];

export const registerActions = (actions) => ACTIONS.forEach((action) => actions.register(action));
