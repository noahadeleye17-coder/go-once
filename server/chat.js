// Passes the chat's model calls to Gemini with the site's key, so visitors need no key.
// The address is public, so this only answers Go Once's own agents, within daily limits.
import { visitorCode } from "./visitor.js";

const GEMINI = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
// Each model has its own free allowance. When one is used up or busy, the next one answers.
export const MODELS = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-3.8-flash"];
export const LIMITS = { bytes: 200_000, messages: 120, answerTokens: 2000, perMinute: 25, perVisitor: 120, perSite: 900 };

const SAY = {
  notOurs: "This only answers the chat on Go Once.",
  tooLong: "This chat is too long to send. Select New chat and ask again.",
  slowDown: "That was a lot at once. Wait a minute, then ask again. The lists still work.",
  visitorDone: "You've used today's free questions. They come back tomorrow. The lists still work, or you can add your own AI key below the chat.",
  siteDone: "Today's free questions are used up for everyone. The lists still work, or you can add your own AI key below the chat.",
  busy: "The AI is busy right now. Wait a minute, then ask again. The lists still work.",
  notSetUp: "The AI isn't set up yet. The lists still work.",
};

/** The opening words of each agent's instructions. Every real call from the page starts with one. */
export function openings(network) {
  const name = network.commondefs.replacement_strings.site_name;
  return network.tools.filter((tool) => tool.instructions).map((tool) => tool.instructions.replaceAll("{site_name}", name).split("{")[0].trim());
}

/** Gemini signs its tool calls. Another model can't check that signature, so send the documented stand-in. */
function withoutSignatures(messages) {
  return messages.map((message) => message.tool_calls
    ? { ...message, tool_calls: message.tool_calls.map((call) => ({ ...call, extra_content: { google: { thought_signature: "skip_thought_signature_validator" } } })) }
    : message);
}

/** partners: networks of sites Go Once can ask. Their agents run in the visitor's browser too, so their calls come here. */
export function makeChat({ key, origin, network, partners = [], counter, fetcher = fetch, now = () => new Date(), log = console }) {
  const starts = [network, ...partners.map((partner) => partner.network)].flatMap(openings);
  const ownTools = new Set([network, ...partners.map((partner) => partner.network)].flatMap((entry) => entry.tools.map((tool) => tool.name)).concat(partners.map((partner) => partner.name), "render_cruse"));
  const cors = { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Methods": "POST", "Access-Control-Allow-Headers": "Content-Type", Vary: "Origin" };
  const say = (status, text) => new Response(text, { status, headers: { ...cors, "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });

  const isOurs = ({ messages, tools = [] }) => Array.isArray(messages) && Array.isArray(tools)
    && messages[0]?.role === "system" && starts.some((start) => String(messages[0].content).startsWith(start))
    && messages.slice(1).every((message) => message && typeof message === "object" && message.role !== "system")
    && tools.every((tool) => ownTools.has(tool?.function?.name));

  /** Counts this call. Returns what to say when a limit is reached. */
  async function overLimit(request) {
    const time = now().toISOString();
    const day = time.slice(0, 10);
    const visitor = visitorCode(request, key, day);
    if (await counter(`minute:${visitor}:${time.slice(0, 16)}`, 120) > LIMITS.perMinute) return SAY.slowDown;
    if (await counter(`visitor:${visitor}`, 86_400) > LIMITS.perVisitor) return SAY.visitorDone;
    if (await counter(`site:${day}`, 86_400) > LIMITS.perSite) return SAY.siteDone;
    return null;
  }

  async function post(request) {
    if (request.headers.get("origin") !== origin) return say(403, SAY.notOurs);
    if (!key) return say(503, SAY.notSetUp);
    const text = await request.text();
    if (text.length > LIMITS.bytes) return say(413, SAY.tooLong);
    let body;
    try { body = JSON.parse(text); } catch { return say(400, SAY.notOurs); }
    if (!body || !isOurs(body)) return say(403, SAY.notOurs);
    if (body.messages.length > LIMITS.messages) return say(413, SAY.tooLong);
    const limit = await overLimit(request);
    if (limit) return say(429, limit);

    for (const [index, model] of MODELS.entries()) {
      const call = {
        model, stream: true, max_tokens: LIMITS.answerTokens, reasoning_effort: "low",
        messages: index ? withoutSignatures(body.messages) : body.messages,
        ...(body.tools?.length ? { tools: body.tools, tool_choice: "auto" } : {}),
      };
      try {
        const reply = await fetcher(GEMINI, {
          method: "POST", body: JSON.stringify(call), signal: AbortSignal.timeout(50_000),
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        });
        if (reply.ok) return new Response(reply.body, { headers: { ...cors, "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-store" } });
        // Google's reason, never what the visitor wrote.
        log.error(`${model} answered ${reply.status}: ${(await reply.text()).slice(0, 300)}`);
      } catch (error) {
        log.error(`${model} could not be reached: ${error.name}`);
      }
    }
    return say(503, SAY.busy);
  }

  return { post, options: () => new Response(null, { status: 204, headers: cors }) };
}
