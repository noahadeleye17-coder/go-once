import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUp, BookOpenCheck, FileSearch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import type { TripApi, TripView } from "./types";

type Stage = "loading" | "ready" | "failed";
/** What the two helpers are doing. site.js fills this in from the agents' own events. */
export type Work = { guide: string; checker: string };
type Site = { start(on: { work(work: Work): void }): Promise<void>; ask(question: string): void };

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const IDLE: Work = { guide: "", checker: "" };
const ANYWHERE = ["I'm seeing a new doctor tomorrow. What should I bring?", "I have a Schengen visa appointment next week.", "I've never had a driver's licence. How do I get one in Nigeria?", "Is Marigold Clinic doing blood tests tomorrow?"];
const ON_A_LIST = ["What should I sort out first?", "What's left on my list?", "Can I go tomorrow?", "How sure are you about the cost?"];

export function Desk({ trip, view }: { trip: TripApi; view: TripView }) {
  const [stage, setStage] = useState<Stage>("loading");
  const [work, setWork] = useState(IDLE);
  const site = useRef<Site>(null);
  const chat = useRef<HTMLDivElement>(null);

  // The runtime fills the empty data-ns-slot boxes below. React never puts anything in them.
  useEffect(() => {
    (import(/* @vite-ignore */ new URL("site.js", document.baseURI).href) as Promise<Site>)
      .then(async (loaded) => { await loaded.start({ work: setWork }); site.current = loaded; setStage("ready"); })
      .catch((error) => { console.error("Assistant startup failed", error); setStage("failed"); });
  }, []);

  const ask = (question: string) => {
    site.current?.ask(question);
    if (innerWidth < 1024) chat.current?.scrollIntoView({ block: "start", behavior: calm() ? "auto" : "smooth" });
  };

  return (
    <section id="assistant" data-state={stage} className="no-print wrap scroll-mt-4 pt-16 sm:pt-20" aria-labelledby="assistant-heading">
      <div id="agent-app" className="desk">
        <div className="desk-intro">
          <h2 id="assistant-heading" className="font-display text-4xl font-bold leading-none tracking-tight sm:text-5xl">Ask at the window</h2>
          <p className="mt-4 max-w-[40ch] text-lg">Say where you're going and what you already have. It opens the list, ticks things off and tells you what's left.</p>
          {stage === "failed" ? (
            <div role="alert" className="mt-6 rounded-3xl bg-white p-6">
              <p className="font-display text-2xl font-bold">The assistant could not load.</p>
              <p className="mt-1">The lists still work without it.</p>
              <Button className="mt-4 h-12 rounded-full px-6 text-base" onClick={() => location.reload()}>Try again</Button>
            </div>
          ) : (
            <ul className="mt-6 divide-y divide-ink/20 border-y border-ink/20" aria-label="Questions you can ask">
              {(view.open ? ON_A_LIST : ANYWHERE).map((question) => (
                <li key={question}>
                  <button type="button" disabled={stage !== "ready" || Boolean(work.guide)} onClick={() => ask(question)}
                    className="group flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 py-3 text-left font-semibold disabled:cursor-default">
                    {question} <ArrowRight className="size-5 shrink-0 transition-transform group-enabled:group-hover:translate-x-1" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div ref={chat} className="desk-window" hidden={stage === "failed"}>
          <div className="awning" aria-hidden />
          <div data-ns-slot="chat" />
          {stage === "loading" && <p className="desk-opening" role="status">Opening the window</p>}
          <div className="ledge">
            {view.open ? (
              <button type="button" className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 text-left" onClick={() => document.querySelector("#visit-title")?.scrollIntoView({ block: "center", behavior: calm() ? "auto" : "smooth" })}>
                <span><strong>{view.title}</strong>: {view.left ? `${view.left} left` : "all ready"}</span>
                <span className="flex shrink-0 items-center gap-1.5 font-bold text-sun">See the list <ArrowUp className="size-5" aria-hidden /></span>
              </button>
            ) : <p>No list open yet.</p>}
          </div>
        </div>

        <div className="desk-helpers" hidden={stage === "failed"}>
          <h3 className="font-display text-xl font-bold">Two helpers, two jobs</h3>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <Helper icon={<BookOpenCheck />} name="The guide" job="Talks to you, opens lists and ticks things off." now={work.guide} />
            <Helper icon={<FileSearch />} name="The page checker" job="Reads one public page at a time. It can't touch your ticks." now={work.checker}>
              <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-2.5 text-sm font-semibold">
                <Checkbox checked={view.lookupsAllowed} onCheckedChange={(value) => trip.allowLookups(value === true)} className="size-6 rounded-full border-2 border-input" />
                Let it check public pages
              </label>
            </Helper>
          </ul>
        </div>

        <div className="desk-small" hidden={stage === "failed"}>
          <p>Marigold Clinic is <a className="font-semibold underline underline-offset-4" href="https://marigold-clinic-demo.vercel.app/">a made-up clinic</a>. It shows how a real office could answer you about today. Go Once always asks you before it contacts another site.</p>
          <p className="mt-2">It's free, with a daily limit. What you type, and the list it reads, go to Google's Gemini AI, and Google may use them to improve its products. Leave out ID numbers and private health details.</p>
          <details>
            <summary>AI model settings: use your own key</summary>
            <div data-ns-slot="settings" />
          </details>
          <details>
            <summary>See what the agents did, step by step</summary>
            <div data-ns-slot="header" />
            <div data-ns-slot="agents" />
          </details>
        </div>
      </div>
    </section>
  );
}

function Helper({ icon, name, job, now, children }: { icon: React.ReactNode; name: string; job: string; now: string; children?: React.ReactNode }) {
  return (
    <li className={`flex gap-4 rounded-3xl p-5 transition-colors ${now ? "bg-ink text-white" : "bg-white"}`}>
      <span aria-hidden className={`grid size-11 shrink-0 place-items-center rounded-full [&_svg]:size-5 ${now ? "bg-sun text-ink" : "bg-[#c9ece5]"}`}>{icon}</span>
      <div className="min-w-0">
        <p className="font-bold">{name}</p>
        <p className={now ? "font-semibold text-sun" : "text-muted-foreground"}>{now || job}</p>
        {children}
      </div>
    </li>
  );
}
