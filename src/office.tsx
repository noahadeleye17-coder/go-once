import { useState, type FormEvent } from "react";
import { CalendarPlus, Loader2, Mail, MapPin, MessageCircle, Navigation, Phone, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Contact, OpenTrip, Place, TripApi } from "./types";

const TONE = { open: "bg-[#c9ece5]", closed: "bg-[#ffd9d2]", holiday: "bg-[#ffd9d2]", weekend: "bg-[#ffe7a3]", unknown: "bg-paper" } as const;
const ICON = { phone: Phone, whatsapp: MessageCircle, email: Mail };
const HREF = { phone: (value: string) => `tel:${value}`, whatsapp: (value: string) => `https://wa.me/${value}`, email: (value: string) => `mailto:${value}` };
const LINK = "font-semibold text-primary underline underline-offset-3";

const DAY = { Mo: "Mon", Tu: "Tue", We: "Wed", Th: "Thu", Fr: "Fri", Sa: "Sat", Su: "Sun" } as Record<string, string>;
/** "Mo-Fr 08:00-16:00; PH off" as people write it. */
const inWords = (hours: string) => hours.replace(/^Mo-Su\b/, "every day").replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su)\b/g, (day) => DAY[day]).replace(/\bPH\b/g, "public holidays").replace(/\boff\b/g, "closed").replace(/\s*-\s*/g, " to ").replace(/^24\/7$/, "day and night");

/** The day, the phone numbers and the nearest office: what people leave the list to look up. */
export function Office({ trip, view, link }: { trip: TripApi; view: OpenTrip; link: string }) {
  return (
    <section id="office" className="mt-7 rounded-3xl bg-white px-6 pb-6" aria-label="Day, contacts and nearest office">
      <div className="grid gap-x-10 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 [&>*]:min-w-0">
        <GoingOn trip={trip} view={view} link={link} />
        <Contacts trip={trip} view={view} />
      </div>
      <Near trip={trip} view={view} />
    </section>
  );
}

function GoingOn({ trip, view, link }: { trip: TripApi; view: OpenTrip; link: string }) {
  const { day } = view;
  const save = () => {
    const url = URL.createObjectURL(new Blob([trip.calendar(link)], { type: "text/calendar" }));
    Object.assign(document.createElement("a"), { href: url, download: `go-once-${day!.date}.ics` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  };
  return (
    <div className="pt-6">
      <h2 className="font-display text-2xl font-bold"><label htmlFor="day">Which day are you going?</label></h2>
      <div className="no-print mt-3 flex flex-wrap gap-2">
        <Input id="day" type="date" min={view.today} value={day?.date ?? ""} onChange={(event) => trip.setDay(event.target.value || null)} className="h-12 w-44 rounded-2xl border-2 border-input px-4 text-base md:text-base" />
        {!day && ["Today", "Tomorrow"].map((word) => <Button key={word} variant="secondary" className="h-12 rounded-full px-5 text-base" onClick={() => trip.setDay(word)}>{word}</Button>)}
      </div>
      <div aria-live="polite">
        {day && (
          <div className={`mt-3 rounded-2xl px-4 py-3 ${TONE[day.verdict]}`}>
            <p className="font-semibold">{day.words}</p>
            {!day.holidaysKnown && view.contact.country && <p className="text-sm">We don't have that year's public holidays yet.</p>}
            {(view.contact.country === "NG" || view.contact.country === "GH" || view.contact.country === "KE") && <p className="text-sm">Eid holidays are announced close to the day, so they aren't in here.</p>}
          </div>
        )}
      </div>
      {day && <Button variant="outline" className="no-print mt-3 h-12 rounded-full border-2 border-ink px-5 text-base" onClick={save}><CalendarPlus /> Remind me the evening before</Button>}
    </div>
  );
}

function Contacts({ trip, view }: { trip: TripApi; view: OpenTrip }) {
  const { brand, brands, contacts, hours, finder, note } = view.contact;
  return (
    <div className="pt-6">
      <h2 className="font-display text-2xl font-bold">Ask before you go</h2>
      {brands && (
        <div className="no-print mt-3">
          <Label htmlFor="brand" className="text-base font-semibold">{brands.label}</Label>
          <select id="brand" value={brand ?? ""} onChange={(event) => trip.setBrand(event.target.value || null)} className="select mt-1 h-12 w-full cursor-pointer rounded-2xl border-2 border-input bg-white pl-4 pr-11 text-base">
            <option value="">Pick yours</option>
            {brands.options.map((option) => <option key={option.name}>{option.name}</option>)}
          </select>
        </div>
      )}
      {contacts.length > 0 && <ul className="mt-1 divide-y divide-border">{contacts.map((entry) => <Line key={entry.value} entry={entry} />)}</ul>}
      {hours && (
        <p className="mt-3"><strong>Hours: {inWords(hours.text)}.</strong> {hours.label}{" "}
          <a className="text-sm font-semibold text-primary underline" href={hours.source.url} target="_blank" rel="noreferrer">Official page</a>
        </p>
      )}
      {finder && <p className="mt-3"><a className={LINK} href={finder.url} target="_blank" rel="noreferrer">{finder.label}</a></p>}
      {note && <p className="mt-2 text-muted-foreground">{note}</p>}
    </div>
  );
}

function Line({ entry }: { entry: Contact }) {
  const Icon = ICON[entry.kind];
  const shown = entry.kind === "whatsapp" ? "Chat on WhatsApp" : entry.value;
  return (
    <li className="flex items-center gap-4 py-3">
      <a href={HREF[entry.kind](entry.value)} target={entry.kind === "whatsapp" ? "_blank" : undefined} rel="noreferrer" aria-label={`${entry.kind === "phone" ? "Call" : entry.kind === "email" ? "Email" : "WhatsApp"} ${entry.label ?? ""} ${entry.value}`}
        className="no-print grid size-12 shrink-0 place-items-center rounded-full bg-primary text-white hover:bg-ink"><Icon className="size-5" aria-hidden /></a>
      <div className="min-w-0">
        <p className={`font-semibold leading-snug [overflow-wrap:anywhere] ${entry.kind === "email" ? "" : "text-lg"}`}>{shown}</p>
        <p className="text-sm text-muted-foreground">
          {entry.label && <>{entry.label}. </>}
          {entry.openNow && <strong className={entry.openNow.open ? "text-official" : "text-destructive"}>{entry.openNow.words}{entry.hoursNote ? ` (${entry.hoursNote})` : ""}. </strong>}
          <a className={`underline ${entry.source.type === "official" ? "font-semibold text-primary" : ""}`} href={entry.source.url} target="_blank" rel="noreferrer">{entry.source.type === "official" ? "Official page" : "News report"}</a>
          {entry.hoursSource && <>, <a className="underline" href={entry.hoursSource.url} target="_blank" rel="noreferrer">hours from a news report</a></>}
        </p>
      </div>
    </li>
  );
}

function Near({ trip, view }: { trip: TripApi; view: OpenTrip }) {
  const [town, setTown] = useState("");
  const [places, setPlaces] = useState<Place[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const google = (words: string) => `https://www.google.com/maps/search/?${new URLSearchParams({ api: "1", query: words })}`;
  const search = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true); setError(""); setPlaces(null);
    const found = await trip.findNear(town).catch((problem) => { console.error("Search failed", problem); return { ok: false as const, reason: "Something went wrong. Try again." }; });
    found.ok ? setPlaces(found.places) : setError(found.reason);
    setBusy(false);
  };
  if (view.place) return (
    <div className="mt-6 border-t border-border pt-6">
      <h2 className="font-display text-2xl font-bold">You're going to</h2>
      <div className="mt-2 flex items-start justify-between gap-3">
        <PlaceFacts place={view.place} />
        <Button variant="ghost" size="icon" className="no-print size-11 shrink-0" aria-label="Choose another office" onClick={() => trip.setPlace(null)}><X /></Button>
      </div>
    </div>
  );
  return (
    <div className="no-print mt-6 border-t border-border pt-6">
      <h2 className="font-display text-2xl font-bold"><Label htmlFor="town" className="font-[inherit] text-[length:inherit]">Find one near you</Label></h2>
      <form onSubmit={search} className="mt-3 flex flex-wrap gap-2">
        <Input id="town" value={town} onChange={(event) => setTown(event.target.value)} placeholder={view.id === "schengen" ? "France, Lagos" : "Your town or area"} className="h-12 min-w-0 flex-1 basis-52 rounded-2xl border-2 border-input px-4 text-base md:text-base" />
        <Button type="submit" disabled={busy} className="h-12 rounded-full px-6 text-base">{busy ? <Loader2 className="animate-spin" /> : <MapPin />} Find</Button>
      </form>
      <p className="mt-2 text-sm text-muted-foreground">Your search goes to OpenStreetMap.</p>
      <div aria-live="polite">
        {error && <p className="mt-3 font-semibold text-destructive">{error}{town.trim().length > 1 && <> <a className={LINK} href={google(`${view.contact.map[0]} ${town}`)} target="_blank" rel="noreferrer">Search Google Maps</a></>}</p>}
        {places && places.length > 0 && (
          <ul className="mt-3 divide-y divide-border border-t border-border">
            {places.map((place) => (
              <li key={place.map} className="flex flex-wrap items-start justify-between gap-3 py-4">
                <PlaceFacts place={place} />
                <Button variant="secondary" className="h-11 rounded-full px-5 text-base" onClick={() => trip.setPlace(place)}>I'm going here</Button>
              </li>
            ))}
          </ul>
        )}
        {places && (
          <p className="mt-3">{places.length ? "Not the one you want?" : `The map doesn't have one in ${town}.`}{" "}
            <a className={LINK} href={google(`${view.contact.map[0]} ${town}`)} target="_blank" rel="noreferrer">Search Google Maps</a>
            {view.contact.finder && <> or <a className={LINK} href={view.contact.finder.url} target="_blank" rel="noreferrer">check the official page</a></>}.
          </p>
        )}
      </div>
    </div>
  );
}

function PlaceFacts({ place }: { place: Place }) {
  return (
    <div className="min-w-0 flex-1 basis-60">
      <p className="text-lg font-semibold leading-snug">{place.name}</p>
      <p className="text-muted-foreground">{place.address}</p>
      <p>{place.openNow && <strong className={place.openNow.startsWith("Open") ? "text-official" : "text-destructive"}>{place.openNow}. </strong>}{place.hours ? `Hours on the map: ${inWords(place.hours)}.` : "The map has no opening hours."}</p>
      <p className="no-print flex flex-wrap gap-x-5">
        {place.directions && <a className={`inline-flex items-center gap-1.5 py-2 ${LINK}`} href={place.directions} target="_blank" rel="noreferrer"><Navigation className="size-4" aria-hidden /> Directions</a>}
        {place.phone && <a className={`py-2 ${LINK}`} href={`tel:${place.phone.split(/[;,]/)[0].replace(/[^\d+]/g, "")}`}>Call {place.phone.split(/[;,]/)[0]}</a>}
        {place.website && <a className={`py-2 ${LINK}`} href={place.website} target="_blank" rel="noreferrer">Website</a>}
        <a className={`py-2 ${LINK}`} href={place.map} target="_blank" rel="noreferrer">On the map</a>
      </p>
    </div>
  );
}
