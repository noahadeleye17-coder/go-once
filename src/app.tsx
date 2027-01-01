import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { CheckMore } from "./check-more";
import { Desk } from "./desk";
import { Message } from "./message";
import { applyHash, writeHash } from "./route";
import { Street } from "./street";
import { TripList } from "./trip-list";
import type { Choices, Group, TripApi, Unfinished, Visit } from "./types";

const GROUPS: { id: Group; name: string; tone: string }[] = [
  { id: "health", name: "Health", tone: "bg-[#ffd9d2]" },
  { id: "money", name: "Bank and SIM", tone: "bg-[#e6dcf8]" },
  { id: "id", name: "ID and papers", tone: "bg-[#c9ece5]" },
  { id: "school", name: "School and NYSC", tone: "bg-[#dfeeb5]" },
  { id: "travel", name: "Passport and visa", tone: "bg-[#ffe7a3]" },
  { id: "driving", name: "Driving", tone: "bg-[#d5def3]" },
];

function useTrip(trip: TripApi) {
  const [view, setView] = useState(() => trip.read());
  useEffect(() => {
    const update = () => setView(trip.read());
    trip.addEventListener("change", update);
    return () => trip.removeEventListener("change", update);
  }, [trip]);
  return view;
}

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const glideTo = (element: Element | null) => element?.scrollIntoView({ behavior: calm() ? "auto" : "smooth" });

export function App({ trip, unknownVisit, choices }: { trip: TripApi; unknownVisit: boolean; choices: Choices }) {
  const view = useTrip(trip);
  const [lost, setLost] = useState(unknownVisit);
  const openId = view.open ? view.id : "";
  const first = useRef(true);

  useEffect(() => {
    const write = () => writeHash(trip);
    const follow = () => setLost(!applyHash(trip));
    trip.addEventListener("change", write);
    addEventListener("popstate", follow);
    return () => { trip.removeEventListener("change", write); removeEventListener("popstate", follow); };
  }, [trip]);

  useEffect(() => {
    document.title = view.open ? `${view.title} (${view.country}) | Go Once` : "Go Once: know what they'll ask for before you go";
  }, [view]);

  // A new screen starts at the top, and a screen reader hears its title.
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (openId) setLost(false);
    // The assistant opened it: stay with the chat. The ledge under it links to the list.
    // Newer browsers return a promise from scrollIntoView, and React breaks if an effect returns one.
    if (document.querySelector('#agent-app [data-turn-active="true"]')) { document.querySelector(".desk-window")?.scrollIntoView({ block: "center" }); return; }
    window.scrollTo(0, 0);
    document.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, [openId]);

  return (
    <>
      <nav className={`no-print ${view.open || lost ? "bg-paper" : "bg-sun"}`} aria-label="Main">
        <div className="wrap flex h-18 items-center justify-between">
          <button type="button" onClick={() => { setLost(false); trip.close(); }} className="flex min-h-11 cursor-pointer items-center gap-2.5 font-display text-2xl font-bold">
            <img src="./img/icon.svg" alt="" className="size-9" /> Go Once
          </button>
          <Button className="h-11 rounded-full px-5 text-base" onClick={() => glideTo(document.querySelector("#assistant"))}>Ask a question</Button>
        </div>
      </nav>
      <main>
        {view.open ? <div className="wrap pt-4"><TripList trip={trip} view={view} choices={choices} /></div>
          : lost ? (
            <div className="wrap">
              <Message title="We don't have that list." actions={<Button className="h-13 rounded-full px-7 text-base" onClick={() => { history.replaceState(null, "", location.pathname); setLost(false); }}>See all visits</Button>}>
                <p>The link may be old or cut short. Pick your visit from the full list, or check the place yourself below.</p>
              </Message>
            </div>
          ) : <Home trip={trip} />}
        <CheckMore trip={trip} view={view} />
        <Desk trip={trip} view={view} />
      </main>
    </>
  );
}

function Home({ trip }: { trip: TripApi }) {
  const [group, setGroup] = useState<Group | "all">("all");
  const [country, setCountry] = useState("all");
  const [query, setQuery] = useState("");
  const list = useRef<HTMLElement>(null);
  // Read after the first paint: what was saved on this device is not in the ready-made HTML.
  const [started, setStarted] = useState<Unfinished[]>([]);
  useEffect(() => setStarted(trip.unfinished().slice(0, 3)), [trip]);
  const every = trip.search("");
  const countries = [...new Set(every.map((visit) => visit.country))].sort((a, b) => Number(b === "Anywhere") - Number(a === "Anywhere") || a.localeCompare(b));
  const visits = trip.search(query).filter((visit) => (group === "all" || visit.group === group) && (country === "all" || visit.country === country || visit.country === "Anywhere"));
  const pick = (next: Group) => {
    setGroup(next);
    glideTo(list.current);
  };
  return (
    <>
      <header className="overflow-hidden bg-sun">
        <div className="wrap grid items-end gap-8 pt-8 md:grid-cols-[1.15fr_1fr] md:pt-12">
          <div className="pb-4 md:pb-16">
            <h1 tabIndex={-1} className="font-display outline-none text-[clamp(2.9rem,7.5vw,5.6rem)] font-extrabold leading-[0.95] tracking-tight">Don't get sent back home.</h1>
            <p className="mt-5 max-w-[38ch] text-xl">See what the bank, clinic or passport office will ask for, who to call and when it's open, before you leave the house.</p>
            <Button className="mt-7 h-14 rounded-full px-8 text-lg" onClick={() => glideTo(list.current)}>Where are you going?</Button>
          </div>
          <Sample trip={trip} />
        </div>
        <div className="overflow-x-auto"><Street onPick={pick} /></div>
      </header>

      <section ref={list} className="wrap scroll-mt-4 pt-14" aria-labelledby="where">
        {started.length > 0 && (
          <div className="mb-10">
            <h2 className="font-display text-2xl font-bold">Carry on</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {started.map((entry) => (
                <li key={entry.visitId + entry.variantId}>
                  <Button variant="outline" className="h-auto min-h-12 whitespace-normal rounded-full border-2 border-ink px-5 py-2 text-left text-base" onClick={() => trip.open(entry.visitId, entry.variantId ?? undefined)}>
                    {entry.title}, {entry.country}: {entry.left} left
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        )}
        <h2 id="where" className="font-display text-4xl font-bold tracking-tight sm:text-5xl">Where are you going?</h2>
        <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2" aria-hidden />
            <Input aria-label="Search visits" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Doctor, BVN, visa, passport" className="h-14 rounded-full border-2 border-ink bg-white pl-13 text-lg md:text-lg" />
          </div>
          <select aria-label="Country" value={country} onChange={(event) => setCountry(event.target.value)} className="select h-14 cursor-pointer rounded-full border-2 border-ink bg-white pl-5 pr-11 text-lg">
            <option value="all">Every country</option>
            {countries.filter((name) => name !== "Anywhere").map((name) => <option key={name}>{name}</option>)}
          </select>
        </div>
        <div role="group" aria-label="Kind of visit" className="mt-4 flex flex-wrap gap-2">
          {[{ id: "all" as const, name: "All" }, ...GROUPS].map((entry) => (
            <Button key={entry.id} variant={group === entry.id ? "default" : "secondary"} aria-pressed={group === entry.id} className="h-11 rounded-full px-5 text-base" onClick={() => setGroup(entry.id)}>{entry.name}</Button>
          ))}
        </div>
        <ul className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visits.map((visit) => <li key={visit.id}><Card visit={visit} onOpen={() => trip.open(visit.id, visit.match?.id)} /></li>)}
        </ul>
        {!visits.length && (
          <div className="rounded-3xl bg-white p-8">
            <p className="font-display text-2xl font-bold">We haven't checked that one yet.</p>
            <p className="mt-1">Find the place below, or give us its web page and we'll pick out what matters.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button className="h-12 rounded-full px-6 text-base" onClick={() => glideTo(document.querySelector("#more"))}>Check it yourself</Button>
              <Button variant="secondary" className="h-12 rounded-full px-6 text-base" onClick={() => { setQuery(""); setGroup("all"); setCountry("all"); }}>Show every visit</Button>
            </div>
          </div>
        )}
      </section>
    </>
  );
}

function Card({ visit, onOpen }: { visit: Visit; onOpen: () => void }) {
  return (
    <button type="button" onClick={onOpen} className={`group flex h-full w-full sm:min-h-44 cursor-pointer flex-col justify-between rounded-3xl p-5 text-left transition-transform sm:p-6 hover:-translate-y-1 ${GROUPS.find((entry) => entry.id === visit.group)!.tone}`}>
      <span className="flex items-start justify-between gap-3">
        <span className="font-display text-[1.7rem] font-bold leading-tight">{visit.title}</span>
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white transition-colors group-hover:bg-ink group-hover:text-white"><ArrowUpRight className="size-5" aria-hidden /></span>
      </span>
      <span className="mt-2 sm:mt-6"><strong className="block">{visit.match?.label ?? visit.country}</strong>{visit.office}{visit.match ? `, ${visit.country}` : visit.variants.length > 2 ? `. ${visit.variants.length} things to do there.` : ""}</span>
    </button>
  );
}

/** A small working list in the header, so people see what they get. It doesn't touch their trip. */
function Sample({ trip }: { trip: TripApi }) {
  const [ready, setReady] = useState<string[]>(["card"]);
  const rows = [["meds", "Every medicine you take, or a full list"], ["others", "Names of other doctors you see"], ["card", "Insurance card"], ["glasses", "Your glasses or hearing aid"]];
  const left = rows.length - ready.length;
  return (
    <div className="sample">
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-display text-2xl font-bold">See a doctor</p>
        <p className="font-semibold" role="status">{left ? `${left} left` : "All ready"}</p>
      </div>
      <ul className="mt-2 divide-y divide-border">
        {rows.map(([id, label]) => (
          <li key={id}>
            <label className="flex min-h-13 cursor-pointer items-center gap-3 py-2">
              <Checkbox checked={ready.includes(id)} onCheckedChange={(value) => setReady(value === true ? [...ready, id] : ready.filter((entry) => entry !== id))} className="size-7 rounded-full border-2 border-input [&_svg]:size-5" />
              <span className={ready.includes(id) ? "text-muted-foreground line-through" : "font-medium"}>{label}</span>
            </label>
          </li>
        ))}
      </ul>
      <button type="button" className="mt-2 min-h-11 cursor-pointer font-bold underline underline-offset-4" onClick={() => trip.open("doctor")}>Open the full list</button>
    </div>
  );
}
