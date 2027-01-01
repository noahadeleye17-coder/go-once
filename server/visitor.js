import { createHash } from "node:crypto";
import { getCache } from "@vercel/functions";

/** A visitor as a scrambled code that changes every day. We never keep the address itself. */
export function visitorCode(request, secret, day) {
  const address = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  return createHash("sha256").update(`${secret}|${day}|${address}`).digest("hex").slice(0, 24);
}

/** Counts in Vercel's shared cache. Close, not exact: two calls in the same instant may count as one. */
export async function counter(name, seconds) {
  const cache = getCache({ namespace: "limits" });
  const count = Number(await cache.get(name) ?? 0) + 1;
  await cache.set(name, count, { ttl: seconds });
  return count;
}
