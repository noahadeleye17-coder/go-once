import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Choices, OpenTrip, Said, TripApi } from "./types";

const people = (count: number) => (count === 1 ? "1 person" : `${count} people`);

/** What visitors say happened, and a form with only taps, so there is nothing to type. */
export function Reports({ trip, view, choices }: { trip: TripApi; view: OpenTrip; choices: Choices }) {
  const [outcome, setOutcome] = useState("");
  const [codes, setCodes] = useState<string[]>([]);
  const [state, setState] = useState<"open" | "sending" | "sent">("open");
  const [error, setError] = useState("");
  const reports = view.reports;
  if (!reports) return null;

  const toggle = (code: string) => setCodes(codes.includes(code) ? codes.filter((entry) => entry !== code) : [...codes, code]);
  const send = async () => {
    setState("sending"); setError("");
    const sent = await trip.report(outcome, codes);
    setState(sent.ok ? "sent" : "open");
    if (!sent.ok) setError(sent.reason);
  };
  const pill = (chosen: boolean) => `h-auto min-h-11 max-w-full shrink whitespace-normal rounded-full border-2 px-4 py-2 text-left text-base sm:px-5 ${chosen ? "border-ink bg-ink text-white hover:bg-ink" : "border-input bg-white text-ink"}`;
  const chips = (legend: string, options: Record<string, string>) => (
    <fieldset className="mt-6">
      <legend className="font-bold">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {Object.entries(options).map(([code, label]) => (
          <Button key={code} variant="outline" aria-pressed={codes.includes(code)} className={pill(codes.includes(code))} onClick={() => toggle(code)}>{label}</Button>
        ))}
      </div>
    </fieldset>
  );

  return (
    <section id="reports" className="no-print mt-10 scroll-mt-4 rounded-3xl bg-[#d5def3] p-6 sm:p-8" aria-labelledby="reports-title">
      <h2 id="reports-title" className="font-display text-3xl font-bold">What really happened</h2>
      {reports.people > 0 ? (
        <>
          <p className="mt-2 text-lg"><strong>{people(reports.people)}</strong> told us how it went. {reports.sentBack ? <><strong>{people(reports.sentBack)}</strong> got sent back.</> : "Nobody got sent back."}</p>
          <Tally title="They were also asked for" said={reports.askedFor} of={reports.people} />
          <Tally title="What went wrong" said={reports.trouble} of={reports.people} />
          <p className="mt-4 text-sm">From visitors, not the office. We haven't checked it.</p>
        </>
      ) : <p className="mt-2 text-lg">Nobody has told us yet. If you've been, you can help the next person.</p>}

      {state === "sent" ? (
        <p role="status" className="mt-6 rounded-2xl bg-white p-5 font-bold">Thank you. The next person will see it.</p>
      ) : (
        <div className="mt-6 rounded-3xl bg-white p-5 sm:p-6">
          <fieldset>
            <legend className="font-display text-xl font-bold">You've been? How did it go?</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {Object.entries(choices.OUTCOMES).map(([code, label]) => (
                <Button key={code} variant="outline" aria-pressed={outcome === code} className={pill(outcome === code)} onClick={() => setOutcome(code)}>{label}</Button>
              ))}
            </div>
          </fieldset>
          {outcome && (
            <>
              {chips("Did they ask for anything that isn't on this list?", choices.ASKED)}
              {chips("Did anything go wrong?", choices.TROUBLE)}
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
                <Button className="h-13 rounded-full px-7 text-base" disabled={state === "sending"} onClick={send}>{state === "sending" && <Loader2 className="animate-spin" />} Send my report</Button>
                <p className="text-sm text-muted-foreground">Only what you tapped is sent. No name.</p>
              </div>
            </>
          )}
          {error && <p role="alert" className="mt-4 font-semibold text-destructive">{error}</p>}
        </div>
      )}
    </section>
  );
}

function Tally({ title, said, of }: { title: string; said: Said[]; of: number }) {
  if (!said.length) return null;
  return (
    <div className="mt-5">
      <h3 className="font-bold">{title}</h3>
      <ul className="mt-2 space-y-2">
        {said.map((entry) => (
          <li key={entry.label} className="relative flex justify-between gap-4 overflow-hidden rounded-xl bg-white/60 px-4 py-2">
            <span aria-hidden className="absolute inset-y-0 left-0 bg-white" style={{ width: `${(entry.people / of) * 100}%` }} />
            <span className="relative font-semibold">{entry.label}</span><span className="relative">{entry.people} of {of}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
