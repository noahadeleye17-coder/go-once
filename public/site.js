// Starts the browser agents in the page's "Ask" section.
const GREETING = "Where are you going? Tell me the office and what you want done, such as \"renew my driver's licence\". I'll open the list and tell you what people forget.";

async function start() {
  const section = document.querySelector("#assistant");
  const status = document.querySelector("#assistant-status");
  const base = new URL("./", import.meta.url).href;
  try {
    const { boot } = await import("./runtime/index.js");
    const { engine } = await boot("#agent-app", { originUrl: base, sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", base).href });
    section.dataset.state = "ready";
    const needsKey = !engine.mockLLM && !engine.publisherFundedLLM && (!engine.byokKey || engine.byokKey === "demo");
    status.textContent = needsKey ? "The lists above work without AI. To chat, add an AI key under AI model settings." : "Ready.";
    const first = document.querySelector("#ns-msgs .ns-msg.bot");
    if (first && !needsKey) first.textContent = GREETING;
  } catch (error) {
    status.textContent = "The assistant could not load. The lists above still work.";
    section.dataset.state = "failed";
    const retry = document.createElement("button");
    retry.className = "retry";
    retry.textContent = "Try again";
    retry.addEventListener("click", () => location.reload());
    status.after(retry);
    console.error("Assistant startup failed", error);
  }
}

await start();
