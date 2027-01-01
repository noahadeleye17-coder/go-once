import { useState, type FormEvent, type ReactNode } from "react";
import { Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type { PageRead, Place, TripApi, TripView } from "./types";

export function CheckMore({ trip, view }: { trip: TripApi; view: TripView }) {
  const [tab, setTab] = useState("place");
  const [url, setUrl] = useState("");
  const [result, setResult] = useState<PageRead | null>(null);
  const [places, setPlaces] = useState<Place[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const allowed = view.lookupsAllowed;
  const about = view.open ? `${view.title} ${view.country === "Anywhere" ? "" : view.country} what to bring` : "";

  const run = async (work: () => Promise<void> | void) => {
    setBusy(true); setError(""); setResult(null); setPlaces(null);
    try { await work(); } catch (problem) {
      console.error("Checking failed", problem);
      setError("Something went wrong while checking. Try again.");
    } finally { setBusy(false); }
  };
  const readUrl = (address: string) => run(async () => {
    const page = await trip.readPage(address);
    page.ok ? setResult(page) : setError(page.reason);
  });
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "");
    if (tab !== "post" && !allowed) return setError("Tick the box first, so it can look things up.");
    if (tab === "place") return run(async () => {
      const found = await trip.findPlaces(value("place"));
      found.ok ? setPlaces(found.places) : setError(found.reason);
    });
    if (tab === "page") return readUrl(url);
    return run(() => {
      const post = trip.readPasted(value("post"), value("from"));
      post.ok ? setResult(post) : setError(post.reason);
    });
  };
  const go = (children: ReactNode) => (
    <Button type="submit" className="mt-4 h-13 rounded-full px-7 text-base" disabled={busy}>
      {busy && <Loader2 className="animate-spin" />} {children}
    </Button>
  );

  return (
    <section className="no-print wrap pt-20" aria-labelledby="more">
      <div className="grid gap-6 rounded-[2rem] bg-primary p-6 text-white sm:p-10 lg:grid-cols-[1fr_1.15fr] lg:gap-12 [&>*]:min-w-0">
      <div>
        <h2 id="more" className="font-display text-4xl font-bold leading-none tracking-tight sm:text-5xl">Going somewhere else?</h2>
        <p className="mt-4 max-w-[40ch] text-lg">Find the place, read its page, or paste what people are saying about it. We pick out the exact sentences about documents, fees and hours, and never reword them.</p>
      </div>
      <div className="rounded-3xl bg-white p-5 text-ink sm:p-6">
        <Tabs value={tab} onValueChange={(next) => { setTab(next); setError(""); setResult(null); setPlaces(null); }}>
          <TabsList className="grid h-13 w-full grid-cols-3 rounded-full p-1">
            <TabsTrigger className="rounded-full text-base" value="place">Place</TabsTrigger>
            <TabsTrigger className="rounded-full text-base" value="page">Web page</TabsTrigger>
            <TabsTrigger className="rounded-full text-base" value="post">Post</TabsTrigger>
          </TabsList>
          <form onSubmit={submit}>
            {tab !== "post" && (
              <Label className="mt-3 flex cursor-pointer items-start gap-3 font-normal leading-normal">
                <Checkbox checked={allowed} onCheckedChange={(value) => trip.allowLookups(value === true)} className="mt-0.5 size-7 rounded-full border-2 border-input [&_svg]:size-5" />
                <span><strong>Let it check public pages.</strong> Your search or link goes to OpenStreetMap or Jina Reader.</span>
              </Label>
            )}
            <TabsContent value="place" className="mt-3">
              <Label htmlFor="place">Office and town</Label>
              <Input id="place" name="place" placeholder="City Hospital, Nairobi" className="mt-1.5 h-13 rounded-2xl border-2 border-input px-4 text-base md:text-base" />
              {go("Find it")}
            </TabsContent>
            <TabsContent value="page" className="mt-3">
              <Label htmlFor="url">The office's page</Label>
              <Input id="url" value={url} onChange={(event) => setUrl(event.target.value)} inputMode="url" placeholder="nhs.uk" className="mt-1.5 h-13 rounded-2xl border-2 border-input px-4 text-base md:text-base" />
              {go("Read the page")}
            </TabsContent>
            <TabsContent value="post" className="mt-3">
              {about && (
                <p className="mb-3 text-sm">See what people are saying, then copy it here:{" "}
                  {[["X", `https://x.com/search?f=live&q=`], ["Facebook", "https://www.facebook.com/search/posts?q="], ["Reddit", "https://www.reddit.com/search/?q="]].map(([name, base]) => (
                    <a key={name} className="mr-3 inline-block py-1 font-semibold text-primary underline" href={base + encodeURIComponent(about)} target="_blank" rel="noreferrer">{name}</a>
                  ))}
                </p>
              )}
              <Label htmlFor="post">The post or WhatsApp message</Label>
              <Textarea id="post" name="post" rows={5} className="mt-1.5 rounded-2xl border-2 border-input px-4 text-base md:text-base" />
              <Label htmlFor="from" className="mt-3">Link to it (optional)</Label>
              <Input id="from" name="from" inputMode="url" className="mt-1.5 h-13 rounded-2xl border-2 border-input px-4 text-base md:text-base" />
              {go("Pick out what matters")}
            </TabsContent>
          </form>
        </Tabs>

        <div aria-live="polite">
          {busy && <p className="mt-4">Looking. This can take up to 20 seconds.</p>}
          {error && <p className="mt-4 font-semibold text-destructive">{error}</p>}
          {places && (places.length ? (
            <ul className="mt-4 divide-y divide-border border-t border-border">
              {places.map((place) => (
                <li key={place.map} className="py-3">
                  <p className="font-semibold">{place.name}</p>
                  <p className="text-sm text-muted-foreground">{place.address}</p>
                  <p className="text-sm">{place.openNow && <strong>{place.openNow}. </strong>}{place.hours ? `Hours on the map: ${place.hours}` : "The map has no opening hours."}</p>
                  <p className="flex flex-wrap gap-x-4 text-sm font-semibold text-primary">
                    {place.directions && <a className="py-1 underline" href={place.directions} target="_blank" rel="noreferrer">Directions</a>}
                    <a className="py-1 underline" href={place.map} target="_blank" rel="noreferrer">Map</a>
                    {place.phone && <a className="py-1 underline" href={`tel:${place.phone}`}>Call {place.phone}</a>}
                    {place.website && <button type="button" className="cursor-pointer py-1 underline" onClick={() => { setTab("page"); setUrl(place.website!); readUrl(place.website!); }}>Read its website</button>}
                  </p>
                </li>
              ))}
            </ul>
          ) : <p className="mt-4">The map doesn't have that place. Try a shorter name with the town.</p>)}
          {result && (
            <div className="mt-4 border-t border-border pt-3">
              <p className="font-semibold">{result.findings.length ? `From ${result.host}` : `We found nothing about documents, fees or hours in ${result.host}.`}</p>
              <ul className="divide-y divide-border">
                {result.findings.map((finding) => (
                  <li key={finding.quote} className="flex items-start justify-between gap-3 py-2.5">
                    <div className="min-w-0 break-words">
                      {finding.under && <p className="text-sm text-muted-foreground">Under "{finding.under}"</p>}
                      <p>{finding.quote}</p>
                    </div>
                    {view.open && (view.findings.some((entry) => entry.quote === finding.quote)
                      ? <span className="shrink-0 py-2 text-sm font-semibold text-official">On your list</span>
                      : <Button variant="outline" className="h-11 shrink-0" onClick={() => trip.keep(result.url, finding.quote)}><Plus /> Keep</Button>)}
                  </li>
                ))}
              </ul>
              {!view.open && result.findings.length > 0 && <p className="mt-2 text-sm text-muted-foreground">Open one of the lists first if you want to keep a sentence on it.</p>}
            </div>
          )}
        </div>
      </div>
      </div>
    </section>
  );
}
