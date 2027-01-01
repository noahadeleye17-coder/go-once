// Starts the browser agents in the chat window, and tells the page what they are doing.
const GREETING = "Hello. Where are you going? Tell me the office and what you want done, and I'll open the list and say what to sort out first.";

// What each step means to a visitor. The runtime's own words name its tools.
const STEPS = {
  website_find_visit: "Looking for your list",
  website_get_trip: "Reading your list",
  website_open_visit: "Opening your list",
  website_set_ready: "Ticking it off",
  website_set_day: "Checking that day",
  website_check_day: "Checking that day",
  website_get_requirements: "Reading the list",
  website_find_place: "Looking on the map",
  website_read_public_page: "Reading the page",
  website_keep_finding: "Adding it to your list",
  page_checker: "Asking the page checker",
  marigold_clinic: "Asking Marigold Clinic",
};
const CHECKERS = ["website_read_public_page", "website_keep_finding"];
const IDLE = { guide: "", checker: "" };

/** Show each step in plain words, in the chat and on the helpers' cards. */
function followSteps(trace, root, onWork) {
  let work = IDLE;
  const show = (next) => {
    work = next;
    onWork(work);
  };
  trace.addEventListener("event", ({ detail }) => {
    if (detail.kind === "run") return show(detail.phase === "start" ? { guide: "Thinking", checker: "" } : detail.phase === "end" ? IDLE : work);
    if (!work.guide || detail.phase !== "start") return;
    const step = STEPS[detail.tool];
    if (CHECKERS.includes(detail.tool)) show({ guide: "Waiting for the page checker", checker: step });
    else if (detail.kind === "agent") show(detail.agent === "page_checker" ? { guide: "Waiting for the page checker", checker: "Getting ready to read" } : { guide: "Thinking", checker: "" });
    else if (step) show({ guide: step, checker: "" });
  });
  // The runtime writes its own status line and box hint. Put ours in their place.
  const input = root.querySelector("#ns-input");
  const plain = () => {
    const line = root.querySelector(".ns-turn-status-text");
    const words = `${work.checker || work.guide || "Thinking"}…`;
    if (line && line.textContent !== words) line.textContent = words;
    const hint = root.querySelector('[data-turn-active="true"]') ? "Add something while it works" : "Type your question";
    if (input.placeholder !== hint) input.placeholder = hint;
  };
  new MutationObserver(plain).observe(root.querySelector("[data-ns-slot=chat]"), { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["placeholder", "data-turn-active"] });
  plain();
}

/** A long answer starts at its first line, under the question. The runtime scrolls to its end. */
function showAnswerFromTop(trace, root) {
  const messages = root.querySelector("#ns-msgs");
  trace.addEventListener("event", ({ detail }) => {
    if (detail.kind !== "run" || detail.phase !== "end") return;
    setTimeout(() => {
      const question = [...messages.querySelectorAll(".ns-msg.user")].at(-1);
      if (question) messages.scrollTop += question.getBoundingClientRect().top - messages.getBoundingClientRect().top - 36;
    }, 150);
  });
}

/** Before another site is asked, a card waits for a yes. Name it and move to it, but never away from the page's own form. */
function announceCards(engine) {
  const ask = engine.onConsent;
  engine.onConsent = async (info) => {
    const answer = ask(info);
    const card = [...document.querySelectorAll("#ns-msgs .ns-consent")].at(-1);
    const title = card?.querySelector(".ns-consent-title");
    if (title) {
      title.textContent = `Ask ${info.peerLabel} for you?`;
      card.setAttribute("role", "group");
      card.setAttribute("aria-label", title.textContent);
      title.tabIndex = -1;
      const active = document.activeElement;
      if (!active || active === document.body || active.closest("#agent-app")) title.focus({ preventScroll: true });
    }
    const decision = await answer;
    if (!document.activeElement || document.activeElement === document.body) document.querySelector("#ns-input").focus({ preventScroll: true });
    return decision;
  };
}

export async function start({ work }) {
  const root = document.querySelector("#agent-app");
  const base = new URL("./", import.meta.url).href;
  const { boot } = await import("./runtime/index.js");
  const { engine, trace } = await boot("#agent-app", { originUrl: base, sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", base).href });
  root.querySelector("#ns-input").setAttribute("aria-label", "Your question");
  const first = root.querySelector("#ns-msgs .ns-msg.bot");
  const needsKey = !engine.mockLLM && !engine.publisherFundedLLM && (!engine.byokKey || engine.byokKey === "demo");
  if (first && !needsKey) first.textContent = GREETING;
  // The runtime names the model the agents ask for. Our server answers with Gemini.
  if (engine.publisherFundedLLM) root.querySelector("#ns-in-use").textContent = "In use: Google Gemini, paid for by Go Once. You don't need a key.";
  // The list of page actions is for the curious, so it sits with the step-by-step log.
  const actions = root.querySelector(".ns-action-status");
  if (actions) root.querySelector("[data-ns-slot=agents]").before(actions);
  announceCards(engine);
  followSteps(trace, root, work);
  showAnswerFromTop(trace, root);
}

export function ask(question) {
  const input = document.querySelector("#ns-input");
  input.value = question;
  document.querySelector("#ns-send").click();
}
