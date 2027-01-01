import { renderToString } from "react-dom/server";
import { App } from "./app";
import { ClosedDoor, Guard } from "./message";
import type { TripApi } from "./types";

/** The home page as HTML, so people see it before any script has loaded. */
export const home = (trip: TripApi) => renderToString(<Guard><App trip={trip} unknownVisit={false} choices={{ OUTCOMES: {}, ASKED: {}, TROUBLE: {} }} /></Guard>);

/** The page for an address that doesn't exist. Plain HTML: it needs no script. */
export const notFound = () => renderToString(
  <>
    <nav className="bg-paper"><div className="wrap flex h-18 items-center"><a href="/" className="flex min-h-11 items-center gap-2.5 font-display text-2xl font-bold"><img src="/img/logo.svg" alt="" className="size-9" /> Go Once</a></div></nav>
    <main className="wrap">
      <section className="mt-4 grid items-center gap-8 rounded-[2rem] bg-sun p-7 sm:p-12 md:grid-cols-[1fr_300px]">
        <div>
          <h1 className="font-display text-5xl font-extrabold leading-none tracking-tight sm:text-6xl">Wrong door.</h1>
          <p className="mt-4 max-w-[40ch] text-lg">There's no page at this address. The link may be old, or a letter may be missing.</p>
          <div className="mt-7 flex flex-wrap gap-2">
            <a href="/" className="inline-flex h-14 items-center rounded-full bg-primary px-8 text-lg font-medium text-white">See all visits</a>
          </div>
        </div>
        <ClosedDoor />
      </section>
    </main>
  </>,
);
