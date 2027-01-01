import { getCache } from "@vercel/functions";
import network from "../../../public/go_once.network.json" with { type: "json" };
import { makeChat } from "../../../server/chat.js";

/** Counts in Vercel's shared cache. Close, not exact: two calls in the same instant may count as one. */
async function counter(name, seconds) {
  const cache = getCache({ namespace: "chat-limits" });
  const count = Number(await cache.get(name) ?? 0) + 1;
  await cache.set(name, count, { ttl: seconds });
  return count;
}

const chat = makeChat({ key: process.env.GEMINI_API_KEY, origin: "https://go-once-flame.vercel.app", network, counter });

export const POST = chat.post;
export const OPTIONS = chat.options;
