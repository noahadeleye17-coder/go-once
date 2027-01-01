import assert from "node:assert/strict";
import test from "node:test";
import { SERVICES, addDays, clinicNow, dateFor, readDay, readService } from "../clinic/public/core/clinic.js";

const friday = { date: "2027-01-01", time: "09:30" };

test("today is the clinic's day, not the visitor's", () => {
  assert.deepEqual(clinicNow(new Date("2027-01-01T23:30:00Z")), { date: "2027-01-02", time: "00:30" });
  assert.equal(addDays("2027-02-28", 1), "2027-03-01");
});

test("a day says if it is open now, what runs and the notice", () => {
  const today = readDay(undefined, friday);
  assert.equal(today.weekday, "Friday");
  assert.equal(today.openNow, true);
  assert.match(today.notice, /paper on Fridays/);
  assert.deepEqual(today.services.map((service) => service.id), ["first", "blood", "results"]);
  assert.equal(readDay(undefined, { ...friday, time: "16:00" }).openNow, false);
  const sunday = readDay("2027-01-03", friday);
  assert.equal(sunday.opens, null);
  assert.deepEqual(sunday.services, []);
  assert.deepEqual(readDay("2027-01-02", friday).services.find((service) => service.id === "first"), { id: "first", name: "First visit", from: "09:00", until: "13:00" });
});

test("bad, past and far dates get a reason", () => {
  for (const date of ["2027-02-30", "tomorrow", "2026-12-31", "2027-06-01"]) assert.equal(readDay(date, friday).ok, false, date);
});

test("a service lists only days it still runs, with that day's notice", () => {
  assert.equal(readService("blood", friday).next[0].date, "2027-01-01");
  const late = readService("blood", { ...friday, time: "10:00" });
  assert.deepEqual(late.next.map((day) => day.weekday), ["Monday", "Wednesday", "Friday"]);
  assert.match(late.next[1].notice, /card machine/);
  assert.equal(readService("surgery", friday).ok, false);
  for (const { id } of SERVICES) assert.ok(readService(id, friday).next.length);
});

test("the clinic works out the day, and says no when the service doesn't run", () => {
  assert.equal(dateFor("tomorrow", friday), "2027-01-02");
  assert.equal(dateFor("Friday", friday), "2027-01-01");
  assert.equal(dateFor("monday", friday), "2027-01-04");
  const saturday = readService("blood", friday, "tomorrow");
  assert.equal(saturday.onTheDay.runs, false);
  assert.equal(saturday.onTheDay.weekday, "Saturday");
  assert.equal(saturday.onTheDay.reason, "Blood test doesn't run on Saturdays.");
  assert.equal(saturday.next[1].weekday, "Monday");
  assert.equal(readService("blood", friday, "sunday").onTheDay.reason, "The clinic is closed on Sundays.");
  assert.equal(readService("blood", friday, "monday").onTheDay.runs, true);
  assert.match(readService("blood", { ...friday, time: "13:00" }, "today").onTheDay.reason, /finished at 10:00/);
  assert.equal(readService("blood", friday, "someday").ok, false);
  assert.equal(readService("blood", friday).onTheDay, undefined);
});
