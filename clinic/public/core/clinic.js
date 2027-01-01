// The clinic's own facts. The page and the agents other sites bring both read them here.
// Marigold Clinic is made up, so every time, price and notice below is an example.
export const ZONE = "Africa/Lagos";
const OPEN = { opens: "08:00", closes: "16:00" };

/** Sunday first, like Date.getUTCDay(). runs: the services on that day. notice: what the door would say. */
const WEEK = [
  { opens: null, closes: null, runs: [], notice: "Closed on Sundays." },
  { ...OPEN, runs: ["first", "blood", "results"], notice: "Mondays are the busiest. Cards are given out from 7:30 and often finish by 11:00." },
  { ...OPEN, runs: ["first", "child", "results"], notice: null },
  { ...OPEN, runs: ["first", "blood", "results"], notice: "The card machine is off for repairs this Wednesday. Bring cash or pay by transfer." },
  { ...OPEN, runs: ["first", "child", "results"], notice: "Staff meeting from 12:00 to 13:00. Nobody is seen in that hour." },
  { ...OPEN, runs: ["first", "blood", "results"], notice: "Records are kept on paper on Fridays, so bring your clinic card. The desk can't look you up." },
  { opens: "09:00", closes: "13:00", runs: ["first", "results"], notice: "Saturdays are for first visits and results only." },
];

export const SERVICES = [
  {
    id: "first", name: "First visit", price: 5000, from: "08:00", until: "14:00",
    bring: ["A photo ID, such as your NIN slip or passport", "₦5,000 for your clinic card", "Every medicine you take, in its box"],
    notNeeded: ["A referral letter", "Passport photos"],
    takes: "About 2 hours",
  },
  {
    id: "blood", name: "Blood test", price: 8000, from: "08:00", until: "10:00",
    bring: ["The test request form from your doctor", "Your clinic card", "₦8,000"],
    notNeeded: ["An appointment"],
    takes: "About 40 minutes. Results are ready the next working day.",
  },
  {
    id: "child", name: "Child check-up, under five", price: 0, from: "09:00", until: "13:00",
    bring: ["Your child's health card", "The parent or guardian's photo ID"],
    notNeeded: ["Money"],
    takes: "About 1 hour",
  },
  {
    id: "results", name: "Collect results", price: 0, from: "11:00", until: "15:00",
    bring: ["Your clinic card, or the receipt from your test"],
    notNeeded: ["An appointment"],
    takes: "About 15 minutes",
  },
];

/** Today's date and time at the clinic, wherever the visitor is. */
export function clinicNow(now = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: ZONE, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now).map(({ type, value }) => [type, value]));
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
}

export function addDays(date, days) {
  return new Date(Date.parse(`${date}T12:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
}

const isDate = (date) => /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(`${date}T12:00:00Z`)) && addDays(date, 0) === date;

const WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

/** Turns "today", "tomorrow" or a weekday into its next date, so no AI has to count days. */
export function dateFor(words, now = clinicNow()) {
  const word = String(words ?? "today").trim().toLowerCase();
  if (word === "today") return now.date;
  if (word === "tomorrow") return addDays(now.date, 1);
  const wanted = WEEKDAYS.indexOf(word);
  if (wanted < 0) return word;
  return Array.from({ length: 7 }, (_, ahead) => addDays(now.date, ahead)).find((date) => new Date(`${date}T12:00:00Z`).getUTCDay() === wanted);
}

/** One day: when it opens, which services run and what the door would say. */
export function readDay(date, now = clinicNow()) {
  const day = date ?? now.date;
  if (!isDate(day)) return { ok: false, reason: "That is not a date. Use year, month and day, such as 2027-01-15." };
  if (day < now.date) return { ok: false, reason: "That day has passed." };
  if (day > addDays(now.date, 30)) return { ok: false, reason: "The clinic only plans 30 days ahead." };
  const { opens, closes, runs, notice } = WEEK[new Date(`${day}T12:00:00Z`).getUTCDay()];
  const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "long", timeZone: "UTC" }).format(new Date(`${day}T12:00:00Z`));
  const today = day === now.date;
  return {
    ok: true, date: day, weekday, today, opens, closes, notice,
    openNow: today && Boolean(opens) && now.time >= opens && now.time < closes,
    services: SERVICES.filter((service) => runs.includes(service.id)).map(({ id, name, from, until }) => ({
      id, name, from: opens > from ? opens : from, until: closes < until ? closes : until,
    })),
  };
}

/** One service: what to bring, what it costs, and the next days it runs. With a day, it says first if the service runs then. */
export function readService(serviceId, now = clinicNow(), day) {
  const service = SERVICES.find((entry) => entry.id === serviceId);
  if (!service) return { ok: false, reason: "The clinic doesn't do that." };
  const { id, name, price, bring, notNeeded, takes } = service;
  const days = Array.from({ length: 8 }, (_, ahead) => readDay(addDays(now.date, ahead), now));
  const next = days.flatMap((day) => {
    const hours = day.services.find((entry) => entry.id === id);
    if (!hours || (day.today && now.time >= hours.until)) return [];
    return [{ date: day.date, weekday: day.weekday, from: hours.from, until: hours.until, notice: day.notice }];
  }).slice(0, 3);
  const asked = day === undefined ? undefined : readDay(dateFor(day, now), now);
  if (asked && !asked.ok) return asked;
  const hours = asked?.services.find((entry) => entry.id === id);
  const over = Boolean(hours) && asked.today && now.time >= hours.until;
  const onTheDay = asked && {
    asked: day, date: asked.date, weekday: asked.weekday, runs: Boolean(hours) && !over,
    ...(hours && !over ? { from: hours.from, until: hours.until, notice: asked.notice } : { reason: over ? `${name} finished at ${hours.until} that day.` : asked.opens ? `${name} doesn't run on ${asked.weekday}s.` : `The clinic is closed on ${asked.weekday}s.` }),
  };
  return { ok: true, id, name, ...(onTheDay && { onTheDay }), price: price ? `₦${price.toLocaleString("en-NG")}` : "Free", bring, notNeeded, takes, next };
}
