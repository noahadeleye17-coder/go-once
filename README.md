# Go Once

Know what a clinic, office or embassy will ask for before you leave the house.

You pick a visit, such as seeing a doctor, fixing your BVN at the bank or a Schengen visa appointment. There are 21 so far, from Canada to Kenya. You get a list of what to do first, what to bring and what it costs. Each line links to the page it came from and says if that page is official. When public pages give different answers, you see all of them.

Each list also covers the rest of the trip:

- **Who to call:** the office's phone, WhatsApp and email, each with the page it came from, and if the line is open now.
- **Which day:** pick one and it warns you about weekends, public holidays and days the office is shut. It can put a reminder in your calendar for the evening before.
- **Where:** type your town to find the nearest office, its hours, its phone and directions. Pick one and it goes into the list you print or send.

## Run it

Needs Node.js 22 or newer.

```shell
npm install
npm run dev
npm test
npm run build
```

`npm run build` writes the whole site to `dist/`. It also writes the home page into the HTML, so people see it before any script loads, and makes `404.html`.

To click through the built site in Chrome, run `npm run build:clinic` too, serve `dist/` and run `node tests/browser.mjs <address>`.

Any static host can serve the lists. The free chat needs Vercel. The host must send `Access-Control-Allow-Origin: *` on the public files, so other agentic sites can read them. `vercel.json` sets this up on Vercel.

## How it works

- `public/core/` holds the lists, the page reader and the checklist rules. The page and the agents use the same code.
- `public/core/offices.js` holds the contacts. `public/core/days.js` holds public holidays for seven countries up to early January 2028 and works out opening hours. Code does this, not the AI.
- `public/go_once.hocon` describes two agents. `trip_guide` talks to you. `page_checker` reads public pages and can't change your ticks or open another list.
- A sentence from a page is only added if the code finds the same words on that page. The AI can't add a quote it made up.
- The assistant looks nothing up until you allow it on the page. "Find one near you" searches the map when you press the button.
- Every list has its own link, such as `#visit=ng-nin&for=child`, so you can send one to someone. What you tick is saved on your device only.
- Other agentic sites can call `go_once` and read the lists. They never see what you ticked.
- The chat is free for visitors. `api/v1/chat/completions.js` passes its calls to Gemini with the site's key, which never reaches the browser. `server/chat.js` only answers this site's own agents and sets a limit per minute, per visitor and per day. Visitors can also use their own key.
- `api/v1/reports.js` takes in "What really happened" reports. People only tap fixed choices, so there is no text to moderate and nothing that can trick an agent. It saves the month and the choices, never who sent them, in one private file (`reports.json`) in Vercel Blob. Anyone can read the counts.
- The lists work without AI.

## Linked site: Marigold Clinic

[Marigold Clinic](https://marigold-clinic-demo.vercel.app/) is a made-up clinic in `clinic/`. It shows how a real office could answer for itself: if it's open today, what to bring, what it costs and what's wrong at the desk. It has its own address, so Go Once talks to it the way it would talk to any other office's site.

- Its network is `https://marigold-clinic-demo.vercel.app/marigold_clinic`. Ask "Is Marigold Clinic doing blood tests tomorrow?" to try it.
- Before anything is sent, a card shows the clinic's name, its address and the question. "Always allow" skips the card for that address until you reload.
- The question is one short sentence. The assistant is told never to put names, phone numbers or health details in it. Nothing filters it, so read the card.
- The clinic's agent runs in your browser and can only read its opening hours, notices, prices and what to bring. Its AI calls go through Go Once's free route, and they use more than the card's estimate.

Build it with `npm run build:clinic`. After changing its `.hocon`, run `npm run agents:clinic`. On Vercel it is a second project on this same repository, with the root directory set to `clinic`.

To run your own copy, set `GEMINI_API_KEY` in Vercel and connect a private Blob store. Then put your address in `llm_router.base_url` in `public/agent-manifest.json` and in the two files in `api/v1/`.

After changing `go_once.hocon` or `agent-manifest.json`, rebuild the agent files. This expects the [agentic-web](https://github.com/cognizant-ai-labs/agentic-web) repository next to this folder.

```shell
npm run agents
```

## Limits

- Some offices don't publish their opening hours. The list says so and gives the number to call.
- Eid holidays aren't in the holiday list, because they are announced close to the day.
- It can't read pages that need a login, and it doesn't search social media by itself. You can paste a post instead.
- It doesn't know if a real office has network or staff today. No real office answers for itself yet; the one that does is made up.
- Lists were checked on 1 January 2027. Each one shows its date, because offices change their rules.

## Credits

- Public holidays: [Nager.Date](https://date.nager.at)
- Interface: [ObsidianUI](https://www.obsidianui.dev) (MIT)
- Agent runtime: Open Agentic Web, see `public/runtime/LICENSE.txt`
- Page text: [Jina Reader](https://jina.ai/reader). Places: © OpenStreetMap contributors

## Licence

MIT, see `LICENSE`. The agent runtime in `public/runtime/` keeps its own licence, Apache 2.0.
