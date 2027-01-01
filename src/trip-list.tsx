import { ArrowLeft, Printer, RotateCcw, Send, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Office } from "./office";
import { Reports } from "./reports";
import { visitHash } from "./route";
import { Walk } from "./street";
import type { Choices, Item, Kind, OpenTrip, Source, TripApi } from "./types";

const GROUPS: [Kind, string][] = [["before", "Before you leave"], ["bring", "Put in your bag"], ["pay", "Money"], ["know", "Good to know"]];
const STAMP = { official: "Official page", news: "News report", guide: "Guide, not official" } as const;

function SourceLink({ source }: { source: Source }) {
  return (
    <a href={source.url} target="_blank" rel="noreferrer" title={`${source.title}. Checked ${source.checked}.`}
      className={`inline-block py-1 text-sm underline underline-offset-3 ${source.type === "official" ? "font-semibold text-primary" : "text-muted-foreground"}`}>
      {STAMP[source.type]}
    </a>
  );
}

export function TripList({ trip, view, choices }: { trip: TripApi; view: OpenTrip; choices: Choices }) {
  const ready = view.left === 0;
  const status = ready ? "You're ready to go." : `${view.left} of ${view.needed} still to get ready`;
  const link = typeof location === "undefined" ? "" : location.origin + location.pathname + visitHash(view.id, view.variant?.id);
  const checked = new Date(`${view.checked}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  return (
    <article aria-labelledby="visit-title">
      <Button variant="ghost" className="no-print -ml-3 h-11 rounded-full text-base" onClick={() => trip.close()}><ArrowLeft /> All visits</Button>
      <div className="mt-2 grid gap-8 lg:grid-cols-[1fr_360px] lg:gap-12">
        <div>
          <h1 id="visit-title" tabIndex={-1} className="outline-none font-display text-5xl font-extrabold leading-none tracking-tight sm:text-6xl">{view.title}</h1>
          <p className="mt-3 text-lg">{view.office}, {view.country === "Anywhere" ? "any country" : view.country}. Checked {checked}.</p>
          {view.variants.length > 0 && (
            <div role="group" aria-label={view.ask ?? "Who or what is it for?"} className="no-print mt-5 flex flex-wrap gap-2">
              {view.ask && <p className="w-full font-display text-2xl font-bold">{view.ask}</p>}
              {view.variants.map((variant) => (
                <Button key={variant.id} className="h-12 rounded-full px-5 text-base" aria-pressed={variant.id === view.variant?.id}
                  variant={variant.id === view.variant?.id ? "default" : "secondary"} onClick={() => trip.open(view.id, variant.id)}>{variant.label}</Button>
              ))}
            </div>
          )}
          <Office key={`${view.id}|${view.variant?.id}`} trip={trip} view={view} link={link} />
          {view.disagreements.map((entry) => (
            <section key={entry.topic} className="mt-7 rounded-3xl bg-[#ffd9d2] p-6">
              <h2 className="font-display text-2xl font-bold">Public pages disagree: {entry.topic[0].toLowerCase() + entry.topic.slice(1)}</h2>
              <ul className="mt-3 divide-y divide-ink/15">
                {entry.claims.map((claim) => (
                  <li key={claim.value} className="flex flex-wrap items-baseline justify-between gap-x-4 py-2">
                    <span className="font-bold">{claim.value}</span><SourceLink source={claim.source} />
                  </li>
                ))}
              </ul>
              <p className="mt-3">{entry.advice}</p>
            </section>
          ))}
          {GROUPS.map(([kind, title]) => {
            const items = view.items.filter((item) => item.kind === kind);
            return items.length > 0 && (
              <section key={kind} className="mt-8">
                <h2 className="font-display text-2xl font-bold">{title}</h2>
                <ul className="mt-3 divide-y divide-border rounded-3xl bg-white px-6 py-1">
                  {items.map((item) => <Row key={`${view.variant?.id}-${item.id}`} item={item} trip={trip} />)}
                </ul>
              </section>
            );
          })}
          {view.findings.length > 0 && (
            <section className="mt-8">
              <h2 className="font-display text-2xl font-bold">What you found</h2>
              <ul className="mt-3 divide-y divide-border rounded-3xl bg-white px-6 py-1">
                {view.findings.map((entry, index) => (
                  <li key={`${entry.url}${entry.quote}`} className="flex items-start justify-between gap-3 py-4">
                    <div className="min-w-0">
                      {entry.under && <p className="text-sm text-muted-foreground">Under "{entry.under}"</p>}
                      <p className="break-words">{entry.quote}</p>
                      <p className="text-sm text-muted-foreground">
                        {entry.type === "page" ? <a className="underline" href={entry.url} target="_blank" rel="noreferrer">{entry.from}</a> : `Somebody's post (${entry.from}). Not official.`}
                      </p>
                    </div>
                    <Button variant="ghost" size="icon" className="no-print size-11" aria-label="Remove" onClick={() => trip.drop(index)}><X /></Button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          <div className={`rounded-3xl p-6 ${ready ? "bg-[#c9ece5]" : "bg-sun"}`}>
            <p role="status" className="font-display text-3xl font-bold leading-tight">
              {status}
            </p>
            <Walk done={(view.needed - view.left) / view.needed} office={view.office} />
            <div className="no-print mt-5 grid gap-2">
              <Button asChild className="h-13 rounded-full text-base"><a href={`https://wa.me/?text=${encodeURIComponent(trip.asMessage(link))}`} target="_blank" rel="noreferrer"><Send /> Send on WhatsApp</a></Button>
              <Button className="h-13 rounded-full border-2 border-ink bg-transparent text-base" variant="outline" onClick={() => window.print()}><Printer /> Print</Button>
              {view.items.some((item) => item.ready) && <Button variant="ghost" className="h-11 rounded-full text-base hover:bg-white/50" onClick={() => trip.reset()}><RotateCcw /> Untick everything</Button>}
              {view.reports && <Button variant="ghost" className="h-11 rounded-full text-base hover:bg-white/50" onClick={() => document.querySelector("#reports")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}>{view.reports.people ? `${view.reports.people} told us how it went` : "Been already? Say how it went"}</Button>}
            </div>
          </div>
          {view.unknowns.length > 0 && (
            <div className="mt-4 rounded-3xl border-2 border-ink/15 p-6">
              <h2 className="font-display text-xl font-bold">What we couldn't confirm</h2>
              <ul className="mt-1 space-y-2">{view.unknowns.map((line) => <li key={line}>{line}</li>)}</ul>
            </div>
          )}
        </aside>
      </div>
      {/* On a phone the summary is far down, so what is left stays in view. */}
      <p aria-hidden className={`no-print sticky bottom-3 z-10 mt-6 rounded-full px-6 py-3.5 text-center font-display text-lg font-bold shadow-lg lg:hidden ${ready ? "bg-[#c9ece5]" : "bg-sun"}`}>{status}</p>
      <Reports key={`${view.id}|${view.variant?.id}`} trip={trip} view={view} choices={choices} />
    </article>
  );
}

function Row({ item, trip }: { item: Item; trip: TripApi }) {
  const id = `item-${item.id}`;
  const tickable = item.kind !== "know";
  return (
    <li className="flex items-start gap-4 py-4">
      {tickable && (
        <Checkbox id={id} checked={item.ready} onCheckedChange={(value) => trip.tick(item.id, value === true)}
          className="relative size-7 rounded-full border-2 border-input after:absolute after:-inset-2.5 [&_svg]:size-5" />
      )}
      <div className="min-w-0 flex-1">
        <label htmlFor={tickable ? id : undefined} className={`text-lg font-semibold leading-snug ${tickable ? "cursor-pointer" : ""} ${item.ready ? "text-muted-foreground line-through" : ""}`}>{item.label}</label>
        {item.optional && <Badge variant="secondary" className="ml-2 rounded-full align-middle">If it applies</Badge>}
        {item.detail && <p className="mt-0.5 text-muted-foreground">{item.detail}</p>}
        <p><SourceLink source={item.source} /></p>
      </div>
    </li>
  );
}
