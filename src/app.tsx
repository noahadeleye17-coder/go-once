import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { CheckMore } from "./check-more";
import { Street } from "./street";
import { TripList } from "./trip-list";
import type { Group, TripApi, TripView, Visit } from "./types";

const GROUPS: { id: Group; name: string; tone: string }[] = [
  { id: "health", name: "Health", tone: "bg-[#ffd9d2]" },
  { id: "id", name: "ID and papers", tone: "bg-[#c9ece5]" },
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

export function App({ trip }: { trip: TripApi }) {
  const view = useTrip(trip);
  const openId = view.open ? view.id : "";
  useEffect(() => { if (openId) window.scrollTo(0, 0); }, [openId]);
  return (
    <>
      <nav className={`no-print ${view.open ? "bg-paper" : "bg-sun"}`}>
        <div className="wrap flex h-18 items-center justify-between">
          <button type="button" onClick={() => trip.close()} className="flex min-h-11 cursor-pointer items-center gap-2.5 font-display text-2xl font-bold">
            <img src="./img/icon.svg" alt="" className="size-9" /> Go Once
          </button>
          <Button asChild className="h-11 rounded-full px-5 text-base"><a href="#assistant">Ask a question</a></Button>
        </div>
      </nav>
      {view.open ? <main className="wrap pt-4"><TripList trip={trip} view={view} /></main> : <Home trip={trip} />}
      <CheckMore trip={trip} view={view} />
    </>
  );
}

function Home({ trip }: { trip: TripApi }) {
  const [group, setGroup] = useState<Group | "all">("all");
  const [country, setCountry] = useState("all");
  const [query, setQuery] = useState("");
  const list = useRef<HTMLElement>(null);
  const every = trip.search("");
  const countries = [...new Set(every.map((visit) => visit.country))].sort((a, b) => Number(b === "Anywhere") - Number(a === "Anywhere") || a.localeCompare(b));
  const visits = trip.search(query).filter((visit) => (group === "all" || visit.group === group) && (country === "all" || visit.country === country || visit.country === "Anywhere"));
  const pick = (next: Group) => {
    setGroup(next);
    list.current?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  return (
    <main>
      <header className="overflow-hidden bg-sun">
        <div className="wrap grid items-end gap-8 pt-8 md:grid-cols-[1.15fr_1fr] md:pt-12">
          <div className="pb-4 md:pb-16">
            <h1 className="font-display text-[clamp(2.9rem,7.5vw,5.6rem)] font-extrabold leading-[0.95] tracking-tight">Don't get sent back home.</h1>
            <p className="mt-5 max-w-[38ch] text-xl">See what the clinic, office or embassy will ask for before you leave the house.</p>
            <Button className="mt-7 h-14 rounded-full px-8 text-lg" onClick={() => list.current?.scrollIntoView({ behavior: "smooth" })}>Where are you going?</Button>
          </div>
          <Sample trip={trip} />
        </div>
        <div className="overflow-x-auto"><Street onPick={pick} /></div>
      </header>

      <section ref={list} className="wrap scroll-mt-4 pt-14" aria-labelledby="where">
        <h2 id="where" className="font-display text-4xl font-bold tracking-tight sm:text-5xl">Where are you going?</h2>
        <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2" aria-hidden />
            <Input aria-label="Search visits" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Doctor, visa, passport" className="h-14 rounded-full border-2 border-ink bg-white pl-13 text-lg md:text-lg" />
          </div>
          <select aria-label="Country" value={country} onChange={(event) => setCountry(event.target.value)} className="h-14 cursor-pointer rounded-full border-2 border-ink bg-white px-5 text-lg">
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
          {visits.map((visit) => <li key={visit.id}><Card visit={visit} onOpen={() => trip.open(visit.id)} /></li>)}
        </ul>
        {!visits.length && (
          <div className="rounded-3xl bg-white p-8">
            <p className="font-display text-2xl font-bold">We haven't checked that one yet.</p>
            <p className="mt-1">Find the place below, or give us its web page and we'll pick out what matters.</p>
          </div>
        )}
      </section>
    </main>
  );
}

function Card({ visit, onOpen }: { visit: Visit; onOpen: () => void }) {
  return (
    <button type="button" onClick={onOpen} className={`group flex h-full w-full sm:min-h-44 cursor-pointer flex-col justify-between rounded-3xl p-5 text-left transition-transform sm:p-6 hover:-translate-y-1 ${GROUPS.find((entry) => entry.id === visit.group)!.tone}`}>
      <span className="flex items-start justify-between gap-3">
        <span className="font-display text-[1.7rem] font-bold leading-tight">{visit.title}</span>
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white transition-colors group-hover:bg-ink group-hover:text-white"><ArrowUpRight className="size-5" aria-hidden /></span>
      </span>
      <span className="mt-2 sm:mt-6"><strong className="block">{visit.country}</strong>{visit.office}</span>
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

export type { TripView };
