import { createRoot, hydrateRoot } from "react-dom/client";
import { App } from "./app";
import { Guard } from "./message";
import { applyHash, isVisitHash } from "./route";
import type { Choices, TripApi } from "./types";
import "./index.css";

// core/ is served as plain files, not bundled. The agents load the same files,
// so the page and the agents share one trip.
const url = (path: string) => new URL(path, document.baseURI).href;
const root = document.getElementById("root")!;
const page = document.documentElement;

try {
  const { trip } = (await import(/* @vite-ignore */ url("core/trip.js"))) as { trip: TripApi };
  const choices = (await import(/* @vite-ignore */ url("core/reports.js"))) as Choices;
  const direct = isVisitHash(location.hash);
  const known = applyHash(trip);
  const app = <Guard><App trip={trip} unknownVisit={!known} choices={choices} /></Guard>;
  // The home page is already in the HTML. A link to a list replaces it.
  if (direct || !root.firstElementChild) {
    root.replaceChildren();
    createRoot(root).render(app);
  } else {
    hydrateRoot(root, app);
  }
  page.dataset.state = "ready";
  trip.loadReports();
} catch (error) {
  console.error("The page could not start", error);
  page.dataset.state = "failed";
}
