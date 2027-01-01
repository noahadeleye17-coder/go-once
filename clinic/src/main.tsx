import { createRoot } from "react-dom/client";
import { App, type Clinic } from "./app";
import "./index.css";

const root = document.getElementById("root")!;
try {
  // The same plain file the clinic's agent reads, so the page and the agent can't disagree.
  const clinic = (await import(/* @vite-ignore */ new URL("core/clinic.js", document.baseURI).href)) as Clinic;
  createRoot(root).render(<App clinic={clinic} />);
} catch (error) {
  console.error("The page could not start", error);
  root.innerHTML = '<div class="wrap" role="alert" style="padding-block:64px"><h1 style="font-size:2rem;font-weight:700">The page didn\'t load.</h1><p>Your connection may have dropped. Reload to try again.</p></div>';
}
