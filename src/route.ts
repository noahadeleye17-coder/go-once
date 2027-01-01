import type { TripApi } from "./types";

// Each list has its own address, such as #visit=ng-nin&for=child, so the back button
// works and a list can be sent to someone.
export const isVisitHash = (hash: string) => hash.startsWith("#visit=");

export function visitHash(visitId: string, variantId?: string | null) {
  return `#visit=${visitId}${variantId ? `&for=${variantId}` : ""}`;
}

/** Open the list the address names. False when the address names a list we don't have. */
export function applyHash(trip: TripApi) {
  if (!isVisitHash(location.hash)) {
    // Other anchors, such as #assistant, are places on the page that is open.
    if (!location.hash && trip.read().open) trip.close();
    return true;
  }
  const params = new URLSearchParams(location.hash.slice(1));
  const visitId = params.get("visit") ?? "";
  const known = trip.open(visitId, params.get("for") ?? undefined).ok || trip.open(visitId).ok;
  if (!known) trip.close();
  return known;
}

/** Put the open list in the address. A new list is a new step back; another choice is not. */
export function writeHash(trip: TripApi) {
  const view = trip.read();
  const next = view.open ? visitHash(view.id, view.variant?.id) : "";
  if (next === location.hash || (!next && !isVisitHash(location.hash))) return;
  const current = new URLSearchParams(location.hash.slice(1)).get("visit");
  const method = view.open && current === view.id ? "replaceState" : "pushState";
  history[method](null, "", next || location.pathname + location.search);
}
