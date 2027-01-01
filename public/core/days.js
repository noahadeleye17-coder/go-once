// Opening hours and public holidays, worked out by plain code so no AI has to count days.

// From date.nager.at, read on 1 January 2027. Only holidays the whole country keeps. India: the three days UIDAI names.
const HOLIDAYS = {
  NG: { "2027-01-01": "New Year's Day", "2027-03-26": "Good Friday", "2027-03-29": "Easter Monday", "2027-05-03": "Workers' Day", "2027-06-12": "Democracy Day", "2027-10-01": "Independence Day", "2027-12-27": "the Christmas holiday", "2028-01-01": "New Year's Day" },
  GH: { "2027-01-01": "New Year's Day", "2027-01-07": "Constitution Day", "2027-03-06": "Independence Day", "2027-03-26": "Good Friday", "2027-03-29": "Easter Monday", "2027-05-01": "May Day", "2027-07-01": "Republic Day", "2027-09-21": "Founders' Day", "2027-12-03": "Farmers' Day", "2027-12-25": "Christmas Day", "2027-12-26": "Boxing Day", "2028-01-01": "New Year's Day" },
  KE: { "2027-01-01": "New Year's Day", "2027-03-26": "Good Friday", "2027-03-29": "Easter Monday", "2027-05-01": "Labour Day", "2027-06-01": "Madaraka Day", "2027-10-11": "Mazingira Day", "2027-10-20": "Mashujaa Day", "2027-12-13": "Jamhuri Day", "2027-12-25": "Christmas Day", "2027-12-26": "Boxing Day", "2028-01-01": "New Year's Day" },
  IN: { "2027-01-26": "Republic Day", "2027-08-15": "Independence Day", "2027-10-02": "Gandhi Jayanti" },
  CA: { "2027-01-01": "New Year's Day", "2027-03-26": "Good Friday", "2027-05-24": "Victoria Day", "2027-07-01": "Canada Day", "2027-09-06": "Labour Day", "2027-09-30": "the National Day for Truth and Reconciliation", "2027-10-11": "Thanksgiving", "2027-12-25": "Christmas Day", "2028-01-01": "New Year's Day" },
  GB: { "2027-01-01": "New Year's Day", "2027-03-26": "Good Friday", "2027-03-29": "Easter Monday", "2027-05-03": "the early May bank holiday", "2027-05-31": "the spring bank holiday", "2027-08-30": "the summer bank holiday", "2027-12-27": "the Christmas bank holiday", "2027-12-28": "the Boxing Day bank holiday", "2028-01-03": "the New Year bank holiday" },
  US: { "2027-01-01": "New Year's Day", "2027-01-18": "Martin Luther King Jr. Day", "2027-02-15": "Presidents' Day", "2027-05-31": "Memorial Day", "2027-06-18": "Juneteenth", "2027-07-05": "Independence Day", "2027-09-06": "Labor Day", "2027-11-11": "Veterans Day", "2027-11-25": "Thanksgiving", "2027-12-24": "Christmas Day", "2027-12-31": "New Year's Day" },
};
const LAST_DAY = "2028-01-03";
const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** The date and time now, in a time zone, or on this device when there is none. */
export function nowIn(zone, now = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { ...(zone ? { timeZone: zone } : {}), year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now).map(({ type, value }) => [type, value]));
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
}

const noon = (date) => new Date(`${date}T12:00:00Z`);
export const isDate = (date) => /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(noon(date).getTime()) && noon(date).toISOString().startsWith(date);
export const addDays = (date, days) => new Date(noon(date).getTime() + days * 86_400_000).toISOString().slice(0, 10);

/** Turns "today", "tomorrow" or a weekday into its next date. Anything else comes back as it was. */
export function dateFor(words, today) {
  const word = String(words ?? "today").trim().toLowerCase();
  if (word === "today") return today;
  if (word === "tomorrow") return addDays(today, 1);
  const wanted = NAMES.findIndex((name) => name.toLowerCase() === word);
  return wanted < 0 ? word : Array.from({ length: 7 }, (_, ahead) => addDays(today, ahead)).find((date) => noon(date).getUTCDay() === wanted);
}

/** Reads the common ways a map writes hours, such as "Mo-Fr 08:00-16:00; Sa off". Returns null if it can't read all of it. */
export function readHours(text) {
  if (!text) return null;
  const week = Array.from({ length: 7 }, () => []);
  if (/^24\/7$/.test(text.trim())) return week.map(() => [["00:00", "24:00"]]);
  let sawDay = false;
  for (const rule of text.split(";").map((part) => part.trim()).filter(Boolean)) {
    if (/^PH\b/i.test(rule)) { if (/^PH (off|closed)$/i.test(rule)) continue; return null; }
    const match = rule.match(/^((?:Mo|Tu|We|Th|Fr|Sa|Su)(?:\s*[-,]\s*(?:Mo|Tu|We|Th|Fr|Sa|Su))*)?\s*(off|closed|\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}(?:\s*,\s*\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2})*)$/i);
    if (!match) return null;
    const days = new Set();
    for (const part of (match[1] ?? "Mo-Su").split(",")) {
      const [from, to = from] = part.split("-").map((day) => DAYS.findIndex((name) => name.toLowerCase() === day.trim().toLowerCase()));
      for (let day = from, left = 7; left; day = (day + 1) % 7, left -= 1) { days.add(day); if (day === to) break; }
    }
    const times = /off|closed/i.test(match[2]) ? [] : match[2].split(",").map((span) => span.split("-").map((time) => time.trim().padStart(5, "0")));
    if (times.some(([from, to]) => to <= from)) return null; // Past midnight: say what the map says, don't guess.
    days.forEach((day) => { week[day] = times; });
    sawDay = true;
  }
  return sawDay ? week : null;
}

const say = (spans) => spans.map(([from, to]) => (from === "00:00" && to === "24:00" ? "all day" : `${from} to ${to}`)).join(" and ");

/** Is it open at this moment, and if not, when next? Null when the hours can't be read. */
export function openNow(text, { date, time }) {
  const week = readHours(text);
  if (!week) return null;
  const spans = (day) => week[noon(day).getUTCDay()];
  const current = spans(date).find(([from, to]) => time >= from && time < to);
  if (current) return { open: true, words: current[1] === "24:00" ? "Open now, day and night" : `Open now, until ${current[1]}` };
  const later = spans(date).find(([from]) => from > time);
  if (later) return { open: false, words: `Closed now, opens at ${later[0]} today` };
  for (let ahead = 1; ahead <= 7; ahead += 1) {
    const day = addDays(date, ahead);
    if (spans(day).length) return { open: false, words: `Closed now, opens ${ahead === 1 ? "tomorrow" : NAMES[noon(day).getUTCDay()]} at ${spans(day)[0][0]}` };
  }
  return { open: false, words: "Closed" };
}

/**
 * What we can say about going on one day. verdict: "closed" (the office's own hours say so), "holiday",
 * "weekend", "open" (its hours cover that day) or "unknown".
 */
export function checkDay(words, { country, hours, today }) {
  const date = dateFor(words, today);
  if (!isDate(date)) return { ok: false, reason: "That is not a date. Use year, month and day, such as 2027-01-15." };
  if (date < today) return { ok: false, reason: "That day has passed." };
  const weekday = NAMES[noon(date).getUTCDay()];
  const week = readHours(hours);
  const spans = week?.[noon(date).getUTCDay()];
  const holiday = HOLIDAYS[country]?.[date] ?? null;
  const day = { ok: true, date, weekday, holiday, holidaysKnown: Boolean(HOLIDAYS[country]) && date <= LAST_DAY };
  if (spans && !spans.length) return { ...day, verdict: "closed", words: `Closed on ${weekday}s.` };
  if (holiday) return { ...day, verdict: "holiday", source: "The public holiday calendar date.nager.at, not the office.", words: `It's ${holiday}, a public holiday. Many offices close, so call first.` };
  if (spans) return { ...day, verdict: "open", words: `Usually open ${say(spans)} on ${weekday}s.` };
  if (["Saturday", "Sunday"].includes(weekday)) return { ...day, verdict: "weekend", words: `It's a ${weekday}. Many offices close at the weekend, so call first.` };
  return { ...day, verdict: "unknown", words: `It's a normal ${weekday}${HOLIDAYS[country] ? ", not a public holiday we know of" : ""}. We don't have this office's hours, so call first.` };
}
