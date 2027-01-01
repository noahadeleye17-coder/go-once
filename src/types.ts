export type Source = { id: string; title: string; url: string; type: "official" | "news" | "guide"; checked: string };
export type Kind = "before" | "bring" | "pay" | "know";
export type Item = { id: string; kind: Kind; label: string; detail?: string; optional: boolean; ready: boolean; source: Source };
export type Choice = { id: string; label: string };
export type Group = "health" | "id" | "travel" | "driving" | "money" | "school";
export type Visit = { id: string; group: Group; title: string; office: string; country: string; variants: Choice[]; match?: Choice | null };
export type Kept = { quote: string; url: string; from: string; type: "page" | "post"; readAt: string; under?: string };
export type Finding = { kind: string; quote: string; under?: string };
export type Place = { name: string; address: string; hours: string | null; openNow?: string | null; phone: string | null; website: string | null; map: string; directions: string | null };
type From = Omit<Source, "id">;
export type Contact = { kind: "phone" | "whatsapp" | "email"; value: string; label?: string; hours?: string; hoursNote?: string; hoursSource?: From; openNow: { open: boolean; words: string } | null; source: From };
export type Office = { country: string | null; map: string[]; near?: string; brand?: string | null; brands?: { label: string; options: { name: string }[] }; contacts: Contact[]; hours?: { text: string; label: string; source: From }; finder: { label: string; url: string } | null; note?: string };
export type Day = { ok: true; date: string; weekday: string; verdict: "open" | "closed" | "holiday" | "weekend" | "unknown"; words: string; holidaysKnown: boolean };
export type Unfinished = { visitId: string; variantId: string | null; title: string; country: string; left: number };
export type Failed = { ok: false; reason: string };
export type PageRead = { ok: true; url: string; host: string; findings: Finding[] };

export type Said = { label: string; people: number };
export type Reported = { people: number; sentBack: number; latest: string; askedFor: Said[]; trouble: Said[]; note: string };
export type Choices = { OUTCOMES: Record<string, string>; ASKED: Record<string, string>; TROUBLE: Record<string, string> };

export type OpenTrip = Visit & {
  open: true;
  ask: string | null;
  variant: Choice | null;
  items: Item[];
  disagreements: { topic: string; advice: string; claims: { value: string; source: Source }[] }[];
  unknowns: string[];
  contact: Office;
  today: string;
  day: Day | null;
  place: Place | null;
  checked: string;
  needed: number;
  left: number;
  findings: Kept[];
  reports: Reported | null;
  lookupsAllowed: boolean;
};
export type TripView = OpenTrip | { open: false; visits: Visit[]; lookupsAllowed: boolean };

export interface TripApi extends EventTarget {
  read(): TripView;
  search(query: string): Visit[];
  open(visitId: string, variantId?: string): { ok: boolean };
  unfinished(): Unfinished[];
  reset(): void;
  loadReports(): Promise<void>;
  report(outcome: string, codes: string[]): Promise<{ ok: true } | Failed>;
  close(): void;
  tick(itemId: string, ready: boolean): unknown;
  allowLookups(allowed: boolean): void;
  readPage(url: string): Promise<PageRead | Failed>;
  readPasted(text: string, from?: string): PageRead | Failed;
  findPlaces(query: string): Promise<{ ok: true; places: Place[] } | Failed>;
  findNear(town: string): Promise<{ ok: true; places: Place[] } | Failed>;
  setDay(words: string | null): Day | { ok: true } | Failed;
  setBrand(name: string | null): unknown;
  setPlace(place: Place | null): void;
  calendar(link?: string): string;
  keep(url: string, quote: string): { ok: boolean; reason?: string };
  drop(index: number): void;
  asMessage(link?: string): string;
}
