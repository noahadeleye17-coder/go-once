# Go Once

Know what a clinic, office or embassy will ask for before you leave the house.

You pick a visit, such as seeing a doctor or a Schengen visa appointment. There are 15 so far, from Canada to Kenya. You get a list of what to do first, what to bring and what it costs. Each line links to the page it came from and says if that page is official. When public pages give different answers, you see all of them.

## Run it

Needs Node.js 22 or newer.

```shell
npm install
npm run dev
npm test
npm run build
```

`npm run build` writes the whole site to `dist/`. It also writes the home page into the HTML, so people see it before any script loads, and makes `404.html`.

To click through the built site in Chrome, serve `dist/` and run `node tests/browser.mjs <address>`.

 Any static host can serve it. The host must send `Access-Control-Allow-Origin: *` on the public files, so other agentic sites can read them. `vercel.json` sets this up on Vercel.

## How it works

- `public/core/` holds the lists, the page reader and the checklist rules. The page and the agents use the same code.
- `public/go_once.hocon` describes two agents. `trip_guide` talks to you. `page_checker` reads public pages and can't change your ticks or open another list.
- A sentence from a page is only added if the code finds the same words on that page. The AI can't add a quote it made up.
- Nothing is looked up until you allow it on the page.
- Every list has its own link, such as `#visit=ng-nin&for=child`, so you can send one to someone. What you tick is saved on your device only.
- Other agentic sites can call `go_once` and read the lists. They never see what you ticked.
- The lists work without an AI key. Only the chat needs one.

After changing `go_once.hocon` or `agent-manifest.json`, rebuild the agent files. This expects the [agentic-web](https://github.com/cognizant-ai-labs/agentic-web) repository next to this folder.

```shell
npm run agents
```

## Limits

- It can't read pages that need a login, and it doesn't search social media by itself. You can paste a post instead.
- It doesn't know if an office has network or staff today.
- Lists were checked on 1 January 2027. Each one shows its date, because offices change their rules.

## Credits

- Interface: [ObsidianUI](https://www.obsidianui.dev) (MIT)
- Agent runtime: Open Agentic Web, see `public/runtime/LICENSE.txt`
- Page text: [Jina Reader](https://jina.ai/reader). Places: © OpenStreetMap contributors
