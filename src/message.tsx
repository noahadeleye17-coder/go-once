import { Component, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

/** One plain message with a way out. Every "something went wrong" screen uses it. */
export function Message({ title, children, actions }: { title: string; children: ReactNode; actions: ReactNode }) {
  return (
    <section className="mt-8 grid items-center gap-8 rounded-[2rem] bg-sun p-7 sm:p-12 md:grid-cols-[1fr_260px]" role="alert">
      <div>
        <h1 className="font-display text-4xl font-extrabold leading-none tracking-tight sm:text-5xl">{title}</h1>
        <div className="mt-4 max-w-[46ch] text-lg">{children}</div>
        <div className="mt-6 flex flex-wrap gap-2">{actions}</div>
      </div>
      <ClosedDoor />
    </section>
  );
}

export function ClosedDoor() {
  return (
    <svg viewBox="0 0 260 260" className="mx-auto w-48 md:w-full" aria-hidden>
      <path d="M20 96 130 36l110 60z" fill="#0b6b62" /><rect x="36" y="96" width="188" height="140" fill="#13877b" />
      <rect x="96" y="124" width="68" height="112" rx="8" fill="#14203a" /><circle cx="150" cy="184" r="5" fill="#ffcf3a" />
      <path d="M130 134v10" stroke="#fff" strokeWidth="3" /><g transform="rotate(-6 130 160)"><rect x="92" y="144" width="76" height="32" rx="7" fill="#fff" /><text x="130" y="166" textAnchor="middle" fontSize="18" fontWeight="700" fill="#b3261e" fontFamily="system-ui, sans-serif">Closed</text></g>
      <rect x="24" y="236" width="212" height="12" rx="4" fill="#0b6b62" />
    </svg>
  );
}

/**
 * A page opened while a new version is going live can mix old and new files, and a reload fixes that.
 * Reload by ourselves once. If it breaks again within a minute, the fault is real, so show the message.
 */
function reloadOnce() {
  try {
    const last = Number(sessionStorage.getItem("go-once-reloaded"));
    if (Date.now() - last < 60_000) return;
    sessionStorage.setItem("go-once-reloaded", String(Date.now()));
    location.reload();
  } catch { /* With no storage we can't count reloads, so don't risk a loop. */ }
}

/** If part of the page breaks, say so and offer a way back, in place of a blank screen. */
export class Guard extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError() { return { broken: true }; }
  componentDidCatch(error: unknown) { console.error("The page broke", error); reloadOnce(); }
  render() {
    if (!this.state.broken) return this.props.children;
    return (
      <main className="wrap">
        <Message title="This page broke." actions={<Button className="h-13 rounded-full px-7 text-base" onClick={() => location.assign(location.pathname)}>Go back to all visits</Button>}>
          <p>It's our fault, not yours. What you ticked is still saved on this device.</p>
        </Message>
      </main>
    );
  }
}
