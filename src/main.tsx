import { createRoot } from "react-dom/client";
import { App } from "./app";
import type { TripApi } from "./types";
import "./index.css";

// core/ is served as plain files, not bundled. The agents load the same files,
// so the page and the agents share one trip.
const url = (path: string) => new URL(path, document.baseURI).href;
const { trip } = (await import(/* @vite-ignore */ url("core/trip.js"))) as { trip: TripApi };

createRoot(document.getElementById("root")!).render(<App trip={trip} />);
import(/* @vite-ignore */ url("site.js"));
