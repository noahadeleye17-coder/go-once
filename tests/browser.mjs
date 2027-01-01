// Clicks through the built site in Chrome. Serve dist/ first, then:
//   node tests/browser.mjs http://127.0.0.1:8080/ [folder for screenshots]
// Map and page lookups are answered here, so nothing leaves the computer.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import puppeteer from "puppeteer-core";

const SITE = process.argv[2] ?? "http://127.0.0.1:8080/";
const SHOTS = process.argv[3];
const PAGE = "### Renewal\nApplicants must bring the original receipt.\nThe fee is $20 for five years.";
const PLACE = [{ name: "Test Clinic", display_name: "Test Clinic, Nairobi", osm_type: "node", osm_id: 1, lat: "6.6", lon: "3.3", extratags: { opening_hours: "Mo-Fr 08:00-16:00", website: "https://clinic.example.org" } }];
const SSE = (delta) => `data: ${JSON.stringify({ model: "test", choices: [{ delta, finish_reason: delta.tool_calls ? "tool_calls" : "stop" }] })}\n\ndata: [DONE]\n\n`;
const CALL = (name, args) => SSE({ tool_calls: [{ index: 0, id: `c-${name}`, type: "function", function: { name, arguments: JSON.stringify(args) } }] });
const CLINIC = "https://marigold-clinic-demo.vercel.app/";
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

const browser = await puppeteer.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] });
let failures = 0;

async function check(name, run, { width = 390, block, model, swap, breaks } = {}) {
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewport({ width, height: width < 600 ? 844 : 800 });
  await page.setRequestInterception(true);
  let asked = 0, swapped = 0;
  const sent = [], visited = [], prompts = [];
  page.on("request", async (request) => {
    const url = request.url();
    const answer = (contentType, body) => request.respond({ status: 200, contentType, body, headers: { "access-control-allow-origin": "*" } });
    // swap: serve an older file this many times, as happens while a new version goes live.
    if (swap && url.endsWith("core/offices.js") && swapped++ < swap) return answer("text/javascript", "export const officeFor = () => null;");
    if (block?.test(url)) return request.abort();
    if (url.includes("r.jina.ai")) return answer("text/plain", PAGE);
    if (url.startsWith(CLINIC)) {
      visited.push(url);
      const file = new URL(url).pathname.slice(1) || "index.html";
      return answer({ js: "text/javascript", json: "application/json", html: "text/html" }[file.split(".").at(-1)] ?? "text/plain", await readFile(new URL(`../clinic/dist/${file}`, import.meta.url)));
    }
    if (url.includes("nominatim")) return answer("application/json", JSON.stringify(PLACE));
    if (url.includes("/api/v1/reports")) {
      if (request.method() === "POST") sent.push(JSON.parse(request.postData()));
      const totals = request.method() === "POST" ? { "ng-licence|first": { people: 3, sentBack: 2, codes: { copies: 2, network: 1 }, latest: "2027-01" } } : { "ng-licence|first": { people: 2, sentBack: 1, codes: { copies: 1 }, latest: "2027-01" } };
      return answer("application/json", JSON.stringify({ totals }));
    }
    if (url.includes("/api/v1/chat/completions")) {
      const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "content-type" };
      if (request.method() === "OPTIONS") return request.respond({ status: 204, headers: cors });
      await wait(500);
      prompts.push(request.postData());
      const body = model?.[asked++];
      return request.respond(body ? { status: 200, contentType: "text/event-stream", body, headers: cors } : { status: 429, contentType: "text/plain", body: "Today's free questions are used up.", headers: cors });
    }
    return request.continue();
  });
  const on = {
    page, sent, visited, prompts,
    go: (path = "", until = "networkidle0") => page.goto(SITE + path, { waitUntil: until }),
    text: () => page.evaluate(() => document.body.innerText),
    click: async (words, within = "body") => {
      const found = await page.evaluate((words, within) => {
        const target = [...document.querySelectorAll(`${within} button, ${within} a`)].find((entry) => entry.textContent.includes(words) && entry.checkVisibility());
        target?.click();
        return Boolean(target);
      }, words, within);
      assert.ok(found, `no "${words}" to press`);
      await wait(300);
    },
    shot: (file, fullPage = false) => SHOTS && page.screenshot({ path: `${SHOTS}/${file}.png`, fullPage }),
  };
  try {
    await run(on);
    if (!breaks) assert.deepEqual(errors, []);
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.ok(wide <= 0, `${wide}px too wide`);
    console.log(`ok   ${name}`);
  } catch (error) {
    failures += 1;
    console.log(`FAIL ${name}: ${error.message}`);
  }
  await context.close();
}

await check("the whole first screen shows before any script runs", async (on) => {
  await on.page.setJavaScriptEnabled(false);
  await on.go("", "load");
  const top = await on.page.$eval("h1", (title) => title.getBoundingClientRect().top);
  assert.ok(top < 300);
  assert.match(await on.text(), /Don't get sent back home/);
  await on.shot("no-script");
});

await check("if the page's code never arrives, it says so", async (on) => {
  await on.go("", "load");
  await wait(300);
  assert.match(await on.text(), /The buttons didn't load/);
  await on.shot("code-failed");
}, { block: /assets\/.*\.js/ });

await check("if a list file never arrives, it says so", async (on) => {
  await on.go("", "load");
  await wait(500);
  assert.match(await on.text(), /The buttons didn't load/);
}, { block: /core\/visits\.js/ });

await check("if only the assistant fails, the lists still work", async (on) => {
  await on.go();
  assert.match(await on.text(), /assistant could not load/i);
  await on.shot("assistant-failed", true);
  await on.click("Schengen", "main li");
  assert.match(await on.text(), /still to get ready/);
}, { block: /runtime\/index\.js/ });

await check("a link opens its own list and choice", async (on) => {
  await on.go("#visit=ng-nin&for=child");
  assert.match(await on.text(), /parent's or guardian's NIN slip/);
  assert.match(await on.page.title(), /Get a NIN/);
  await on.shot("direct-link");
});

await check("a link to a list we don't have says so, and leads out", async (on) => {
  await on.go("#visit=moon-permit");
  assert.match(await on.text(), /We don't have that list/);
  await on.shot("unknown-list");
  await on.click("See all visits");
  assert.match(await on.text(), /Where are you going/);
});

await check("back and forward work", async (on) => {
  await on.go();
  await on.click("Schengen", "main li");
  assert.match(on.page.url(), /#visit=schengen$/);
  await on.page.goBack(); await wait(300);
  assert.match(await on.text(), /Where are you going/);
  await on.page.goForward(); await wait(300);
  assert.equal(await on.page.$eval("h1", (title) => title.textContent), "Schengen visa appointment");
});

await check("ticks survive a reload, and the home page offers to carry on", async (on) => {
  await on.go("#visit=schengen");
  await on.page.click("#item-photo");
  await on.page.click("#item-form");
  await on.click("All visits");
  await on.page.reload({ waitUntil: "networkidle0" });
  assert.match(await on.text(), /Schengen visa appointment, Europe: 6 left/);
  await on.shot("carry-on", true);
  await on.click("6 left");
  assert.equal(await on.page.$eval("#item-photo", (box) => box.dataset.state), "checked");
  await on.click("Untick everything");
  assert.match(await on.text(), /8 of 8 still to get ready/);
});

await check("everything ready", async (on) => {
  await on.go("#visit=uk-gp");
  for (const id of await on.page.$$eval("[id^=item-]", (boxes) => boxes.map((box) => box.id))) await on.page.click(`#${id}`);
  assert.match(await on.text(), /You're ready to go/);
  await wait(700);
  assert.equal(await on.page.$eval(".walk svg[style]", (person) => person.style.left), "96%");
  await on.shot("ready", true);
});

await check("search with no match leads somewhere", async (on) => {
  await on.go();
  await on.page.type("[aria-label='Search visits']", "library");
  assert.match(await on.text(), /We haven't checked that one yet/);
  await on.click("Show every visit");
  assert.match(await on.text(), /See a doctor/);
});

await check("nothing is looked up before permission; then place, page and keep work", async (on) => {
  let asked = 0;
  on.page.on("request", (request) => { if (/nominatim|jina/.test(request.url())) asked += 1; });
  await on.go("#visit=doctor");
  await on.page.type("#place", "Test Clinic, Nairobi");
  await on.click("Find it");
  assert.match(await on.text(), /Tick the box first/);
  assert.equal(asked, 0);
  await on.page.evaluate(() => document.querySelector("form [role=checkbox]").click());
  await on.click("Find it");
  assert.match(await on.text(), /Mo-Fr 08:00-16:00/);
  await on.click("Read its website"); await wait(300);
  assert.match(await on.text(), /Under "Renewal"/);
  await on.click("Keep");
  assert.match(await on.text(), /What you found\s+Under "Renewal"/);
});

await check("a pasted post is picked apart and marked as not official", async (on) => {
  await on.go("#visit=doctor");
  await (await on.page.$("[role=tab]:nth-child(3)")).click(); await wait(200);
  await on.page.type("#post", "They asked me for two passport photographs and the network was down.");
  await on.click("Pick out what matters");
  await on.click("Keep");
  assert.match(await on.text(), /Somebody's post/);
});

await check("the three tabs fit on a small phone", async (on) => {
  await on.go();
  const spill = await on.page.$eval("[role=tablist]", (list) => Math.max(...[...list.children].map((tab) => tab.getBoundingClientRect().right)) - list.getBoundingClientRect().right);
  assert.ok(spill <= 0, `${spill}px out`);
}, { width: 320 });

await check("when the map can't be reached, it says so", async (on) => {
  await on.go();
  await on.page.evaluate(() => document.querySelector("form [role=checkbox]").click());
  await on.page.type("#place", "Test Clinic"); await on.click("Find it");
  assert.match(await on.text(), /map could not be reached/);
}, { block: /nominatim/ });

await check("the page for a wrong address", async (on) => {
  await on.go("404.html");
  assert.match(await on.text(), /Wrong door/);
  await on.shot("404");
}, { width: 1280 });

const CHAT = [CALL("website_open_visit", { visitId: "schengen" }), CALL("website_set_ready", { itemId: "photo", ready: true }), SSE({ content: "I opened your **Schengen visa** list and ticked your photo. Sort these out first:\n\n- travel insurance\n- proof of money" + "\n- one more line".repeat(40) + "" })];
for (const width of [390, 1366]) {
  await check(`the chat answers without a key, and works the page (${width}px)`, async (on) => {
    await on.go();
    await wait(500);
    assert.doesNotMatch(await on.text(), /API key required|To start, connect/);
    await (await on.page.$("#assistant")).screenshot(SHOTS ? { path: `${SHOTS}/desk-${width}.png` } : {});
    await on.click("Schengen visa appointment next week", "#assistant");
    await wait(300);
    assert.match(await on.text(), /Thinking…|Opening your list…/);
    await wait(600);
    await (await on.page.$("#assistant")).screenshot(SHOTS ? { path: `${SHOTS}/desk-busy-${width}.png` } : {});
    await wait(2500);
    assert.match(await on.text(), /Sort these out first/);
    assert.equal(await on.page.$eval("#item-photo", (box) => box.dataset.state), "checked");
    const box = await on.page.$eval("#ns-input", (input) => input.getBoundingClientRect().top);
    assert.ok(box > 0 && box < 850, `the chat moved away, to ${box}px`);
    const gap = await on.page.$eval("#ns-msgs", (list) => [...list.querySelectorAll(".user")].at(-1).getBoundingClientRect().top - list.getBoundingClientRect().top);
    assert.ok(gap >= 0 && gap < 80, `the question is ${gap}px from the top, so the answer's start is out of sight`);
    await on.page.screenshot(SHOTS ? { path: `${SHOTS}/after-answer-${width}.png` } : {});
    await (await on.page.$("#assistant")).screenshot(SHOTS ? { path: `${SHOTS}/desk-answer-${width}.png` } : {});
    await on.page.evaluate(() => document.querySelectorAll(".desk-small > details").forEach((entry) => { entry.open = true; }));
    await (await on.page.$("#assistant")).screenshot(SHOTS ? { path: `${SHOTS}/desk-open-${width}.png` } : {});
  }, { width, model: CHAT });
}

for (const width of [390, 1366]) {
  await check(`first licence, renewal, and a report with only taps (${width}px)`, async (on) => {
    await on.go();
    await on.click("Get or renew a driver", "main li");
    assert.match(await on.text(), /Finish training at an accredited driving school/);
    await on.shot(`licence-first-${width}`, true);
    await on.click("Renewal");
    assert.match(await on.text(), /Your old licence/);
    assert.match(await on.text(), /Nobody has told us yet/);
    await on.click("My first licence");
    assert.match(await on.text(), /2 people told us how it went/);
    await on.click("Sent back", "#reports"); await on.click("Photocopies", "#reports"); await on.click("network was down", "#reports");
    await (await on.page.$("#reports")).screenshot(SHOTS ? { path: `${SHOTS}/reports-form-${width}.png` } : {});
    const spill = await on.page.$eval("#reports", (box) => Math.max(...[...box.querySelectorAll("button")].map((button) => button.getBoundingClientRect().right)) - box.getBoundingClientRect().right);
    assert.ok(spill < 0, `a button sticks out by ${spill}px`);
    await on.click("Send my report");
    assert.deepEqual(on.sent, [{ visitId: "ng-licence", variantId: "first", outcome: "back", codes: ["copies", "network"] }]);
    assert.match(await on.text(), /3 people told us how it went[\s\S]*Thank you/);
    await (await on.page.$("#reports")).screenshot(SHOTS ? { path: `${SHOTS}/reports-${width}.png` } : {});
  }, { width });
}

await check("the assistant can open one list after another in the same chat", async (on) => {
  await on.go();
  await on.click("Schengen visa appointment next week", "#assistant"); await wait(1800);
  await on.click("sort out first", "#assistant"); await wait(1800);
  assert.equal(await on.page.$eval("h1", (title) => title.textContent), "See a doctor");
  await on.click("What's left on my list", "#assistant"); await wait(1800);
  assert.equal(await on.page.$eval("h1", (title) => title.textContent), "Get a NIN");
  assert.match(await on.text(), /Third answer/);
}, { model: [CALL("website_open_visit", { visitId: "schengen" }), SSE({ content: "First answer" }), CALL("website_open_visit", { visitId: "doctor" }), SSE({ content: "Second answer" }), CALL("website_open_visit", { visitId: "ng-nin" }), SSE({ content: "Third answer" })] });

for (const width of [390, 1366]) {
  await check(`the day, the numbers to call and the nearest office (${width}px)`, async (on) => {
    await on.go("#visit=ng-nin&for=adult");
    assert.match(await on.text(), /08000616462[\s\S]*Chat on WhatsApp/);
    assert.equal(await on.page.$eval('#office a[aria-label^="Call"]', (link) => link.getAttribute("href")), "tel:08000616462");
    await on.click("Tomorrow", "#office");
    assert.match(await on.text(), /(Usually open|Closed on|public holiday)[\s\S]*Remind me the evening before/);
    await on.page.type("#town", "Ikeja");
    await on.click("Find", "#office"); await wait(600);
    assert.match(await on.text(), /Test Clinic[\s\S]*(Open now|Closed now)/);
    await (await on.page.$("#office")).screenshot(SHOTS ? { path: `${SHOTS}/office-found-${width}.png` } : {});
    await on.click("I'm going here", "#office");
    assert.match(await on.text(), /You're going to[\s\S]*Test Clinic/);
    await on.shot(`office-${width}`, true);
    await on.go("#visit=ng-nin&for=adult");
    await on.page.reload({ waitUntil: "networkidle0" });
    assert.match(await on.text(), /You're going to[\s\S]*Test Clinic/);
  }, { width });
}

await check("a search for BVN opens that job at the bank, and the picked bank shows its own line", async (on) => {
  await on.go();
  await on.page.type('[aria-label="Search visits"]', "bvn wrong name");
  await on.click("Fix my BVN details");
  assert.match(on.page.url(), /visit=ng-bank&for=fix$/);
  assert.match(await on.text(), /What are you going to do there\?[\s\S]*A sworn affidavit/);
  await on.page.select("#brand", "UBA"); await wait(200);
  assert.equal(await on.page.$eval('#office a[aria-label^="Call"]', (link) => link.getAttribute("href")), "tel:07002255822");
  await on.click("Use an old account again");
  assert.match(await on.text(), /UBA helpline[\s\S]*The Central Bank dropped it in March 2026[\s\S]*Yes, on GTBank's page/);
  await on.page.type("#town", "Akure"); await on.click("Find", "#office"); await wait(600);
  assert.match(await on.page.$eval("#office", (box) => [...box.querySelectorAll("a")].find((link) => link.textContent === "Search Google Maps").href), /query=UBA\+Akure/);
});

await check("when the map is down, the office search offers Google Maps", async (on) => {
  await on.go("#visit=ng-nin&for=adult");
  await on.page.type("#town", "Ikeja");
  await on.click("Find", "#office"); await wait(600);
  assert.match(await on.page.$eval("#office", (box) => [...box.querySelectorAll("a")].find((link) => link.textContent === "Search Google Maps").href), /query=NIMC\+Ikeja/);
}, { block: /nominatim/ });

await check("old and new files mixed during an update: it reloads by itself", async (on) => {
  await on.go("#visit=ng-nin&for=adult"); await wait(1500);
  assert.match(await on.text(), /08000616462/);
}, { swap: 1, breaks: true });

await check("a real fault shows the message and doesn't reload for ever", async (on) => {
  await on.go("#visit=ng-nin&for=adult"); await wait(1500);
  assert.match(await on.text(), /This page broke/);
}, { swap: 99, breaks: true });

const ASK_CLINIC = CALL("marigold_clinic", { request: "Blood test on 2027-01-15: open, hours, what to bring, price?" });
await check("the made-up clinic answers from its own site, only after a yes", async (on) => {
  await on.go();
  await on.click("Is Marigold Clinic doing", "#assistant"); await wait(1500);
  assert.match(await on.text(), /Ask Marigold Clinic \(made up\) for you\?/);
  assert.deepEqual(on.visited, []);
  await (await on.page.$("#assistant")).screenshot(SHOTS ? { path: `${SHOTS}/clinic-card.png` } : {});
  await on.click("Allow", "#assistant"); await wait(5000);
  assert.ok(on.visited.some((url) => url.endsWith("bridge/bridge-actions.js")));
  assert.match(on.prompts[2], /test request form/, "the clinic's own facts never reached its agent");
  assert.match(on.prompts[2], /closed on Sundays/);
  assert.match(await on.text(), /Bring your request form/);
  await (await on.page.$("#assistant")).screenshot(SHOTS ? { path: `${SHOTS}/clinic-answer.png` } : {});
}, { model: [ASK_CLINIC, CALL("website_get_service", { serviceId: "blood", day: "sunday" }), SSE({ content: "The clinic says: form and card." }), SSE({ content: "Bring your request form." })] });

await check("saying no to the clinic contacts nobody", async (on) => {
  await on.go();
  await on.click("Is Marigold Clinic doing", "#assistant"); await wait(1500);
  await on.click("Decline", "#assistant"); await wait(1500);
  assert.deepEqual(on.visited, []);
  assert.match(on.prompts[1], /declined/);
}, { model: [ASK_CLINIC, SSE({ content: "I didn't ask the clinic." })] });

await check("when the free questions are used up, the chat says so", async (on) => {
  await on.go();
  await on.click("new doctor tomorrow", "#assistant");
  await wait(1200);
  assert.match(await on.text(), /Today's free questions are used up/);
});

await check("laptop: home and a list", async (on) => {
  await on.go();
  await on.shot("laptop-home", true);
  await on.click("Get or renew a driver", "main li");
  await on.shot("laptop-list", true);
}, { width: 1366 });

await browser.close();
if (failures) process.exitCode = 1;
