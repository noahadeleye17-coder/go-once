import assert from "node:assert/strict";
import test from "node:test";
import { checkDay, dateFor, nowIn, openNow, readHours } from "../public/core/days.js";
import { officeFor } from "../public/core/offices.js";
import { Trip } from "../public/core/trip.js";
import { VISITS, requirements } from "../public/core/visits.js";

const friday = { date: "2027-01-08", time: "15:30" };

test("reads hours the way maps write them, and never guesses", () => {
  const week = readHours("Mo-Fr 08:00-17:00; We 09:00-17:00; PH off");
  assert.deepEqual(week[3], [["09:00", "17:00"]]);
  assert.deepEqual(week[1], [["08:00", "17:00"]]);
  assert.deepEqual(week[6], []);
  assert.deepEqual(readHours("Sa-Mo 9:00-12:00,13:00-16:00")[0], [["09:00", "12:00"], ["13:00", "16:00"]]);
  for (const odd of ["Mo-Fr 08:00-16:00 \"by appointment\"", "sunrise-sunset", "Mo-Sa 20:00-02:00", "PH 10:00-12:00", "", null]) assert.equal(readHours(odd), null, String(odd));
});

test("says if it is open now, and when it opens next", () => {
  assert.equal(openNow("Mo-Fr 08:00-16:00", friday).words, "Open now, until 16:00");
  assert.equal(openNow("Mo-Fr 08:00-16:00", { ...friday, time: "16:00" }).words, "Closed now, opens Monday at 08:00");
  assert.equal(openNow("Mo-Fr 08:00-16:00", { ...friday, time: "07:59" }).words, "Closed now, opens at 08:00 today");
  assert.equal(openNow("24/7", friday).open, true);
  assert.equal(openNow("by appointment", friday), null);
});

test("knows weekends, holidays and the office's own hours", () => {
  const ask = (day, more = {}) => checkDay(day, { country: "NG", today: "2027-01-01", ...more });
  assert.equal(ask("2027-03-26").verdict, "holiday");
  assert.equal(ask("tomorrow").verdict, "weekend");
  assert.equal(ask("monday").date, "2027-01-04");
  assert.equal(ask("monday").verdict, "unknown");
  assert.equal(ask("monday", { hours: "Mo-Fr 08:00-16:00" }).words, "Usually open 08:00 to 16:00 on Mondays.");
  assert.equal(ask("saturday", { hours: "Mo-Fr 08:00-16:00" }).verdict, "closed");
  assert.equal(ask("2027-03-26", { hours: "Mo-Fr 08:00-16:00" }).verdict, "holiday");
  assert.equal(ask("2026-12-31").ok, false);
  assert.equal(ask("2027-02-30").ok, false);
  assert.equal(ask("2029-01-03").holidaysKnown, false);
  assert.equal(dateFor("Friday", "2027-01-01"), "2027-01-01");
  assert.deepEqual(nowIn("Africa/Lagos", new Date("2027-01-01T23:30:00Z")), { date: "2027-01-02", time: "00:30" });
});

test("every visit has an office entry, and every contact names its page", () => {
  for (const { id } of VISITS) {
    const office = officeFor(id);
    assert.ok(office?.map.length, id);
    for (const entry of [...office.contacts, ...(office.brands?.options ?? []).flatMap((option) => option.contacts)]) {
      assert.match(entry.source.url, /^https:\/\//, id);
      assert.match(entry.value, { phone: /^\+?\d{3,15}$/, whatsapp: /^\d{10,15}$/, email: /^\S+@\S+\.\S+$/ }[entry.kind], id);
      if (entry.hours) assert.ok(readHours(entry.hours), `${id} ${entry.hours}`);
    }
    if (office.hours) assert.ok(readHours(office.hours.text), id);
    assert.ok(requirements(id).contact);
  }
});

test("the day and the chosen office are kept, change the answer, and go into the message and the calendar", async () => {
  const kept = new Map();
  const storage = { getItem: (key) => kept.get(key) ?? null, setItem: (key, value) => kept.set(key, value) };
  const trip = new Trip({ storage });
  trip.open("ng-nin", "adult");
  assert.equal(trip.setDay("someday").ok, false);
  const monday = trip.setDay("monday").date;
  trip.setPlace({ name: "NIMC, Akure; Ondo", address: "Igoba, Akure", hours: "Mo off; Tu-Fr 08:00-16:00", phone: null, website: null, map: "https://www.openstreetmap.org/node/1", directions: null });
  assert.equal(trip.read().day.verdict, "closed");
  trip.setPlace({ ...trip.read().place, hours: null });
  assert.equal(trip.read().day.verdict, "open", "with no hours on the map, NIMC's own hours count");
  assert.match(trip.asMessage(), /📅 Monday[\s\S]*📍 NIMC, Akure[\s\S]*📞 Free customer line: 08000616462\n📞 WhatsApp: \+234 701 566 6971/);
  const file = trip.calendar("https://x.example/");
  assert.match(file, new RegExp(`DTSTART;VALUE=DATE:${monday.replaceAll("-", "")}\r\n`));
  assert.match(file, /SUMMARY:Get a NIN: NIMC\\, Akure\\; Ondo\r\n/);
  for (const line of file.split("\r\n")) assert.ok(new TextEncoder().encode(line).length <= 75, line);
  const again = new Trip({ storage });
  again.open("ng-nin", "adult");
  assert.equal(again.read().place.name, "NIMC, Akure; Ondo");
  kept.set("go-once-trips", JSON.stringify({ "ng-nin|adult": { ticked: [], findings: [], day: "2020-01-01", place: { name: "Bad", map: "javascript:alert(1)" } } }));
  const old = new Trip({ storage });
  old.open("ng-nin", "adult");
  assert.equal(old.read().day, null);
  assert.equal(old.read().place, null);
});

test("looking for an office stays in its country, tries its second name, and drops unsafe links", async () => {
  const asked = [];
  const rows = [{ name: "NIMC", display_name: "NIMC, Ikeja", osm_type: "node", osm_id: 2, lat: "6.6", lon: "3.3", extratags: { opening_hours: "24/7", website: "javascript:alert(1)" } }];
  const trip = new Trip({ fetcher: async (url) => { asked.push(new URL(url).searchParams); return Response.json(asked.length === 1 ? [] : rows); } });
  trip.pause = 0;
  trip.open("ng-nin");
  const found = await trip.findNear("Ikeja");
  assert.deepEqual(asked.map((params) => [params.get("q"), params.get("countrycodes")]), [["NIMC Ikeja", "ng"], ["National Identity Management Commission Ikeja", "ng"]]);
  assert.equal(found.places[0].website, null);
  assert.equal(found.places[0].openNow, "Open now, day and night");
  assert.match(found.places[0].directions, /destination=6.6,3.3/);
  assert.equal((await trip.findNear(" ")).ok, false);
});
