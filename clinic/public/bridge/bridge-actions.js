// What other agentic sites may read: the facts on the clinic's public page, and nothing else.
import { SERVICES, clinicNow, dateFor, readDay, readService } from "../core/clinic.js";

const share = (name, description, properties, required, execute) => ({
  name, description, execute, effect: "read", availability: "bridge", callerOrigins: ["*"],
  inputSchema: { type: "object", additionalProperties: false, properties, required },
});

const DAY = { type: "string", maxLength: 10, description: "today, tomorrow, a weekday such as monday, or a date such as 2027-01-15. Pass the visitor's own word. The clinic works out the date." };

const ACTIONS = [
  share("get_day", "Read one day at the clinic: if it is open, its hours, which services run and when, and that day's notice.",
    { day: DAY }, ["day"],
    ({ day }) => readDay(dateFor(day))),
  share("get_service", "Read one service: what to bring, what is not needed, the price, how long it takes and the next days it runs, with that day's notice. When the question names a day, pass it: onTheDay then says if the service runs on it.",
    { serviceId: { type: "string", enum: SERVICES.map((service) => service.id), description: SERVICES.map((service) => `${service.id}: ${service.name}`).join(". ") }, day: DAY }, ["serviceId"],
    ({ serviceId, day }) => readService(serviceId, clinicNow(), day)),
];

export const registerActions = (actions) => ACTIONS.forEach((action) => actions.register(action));
