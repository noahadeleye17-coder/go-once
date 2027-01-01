import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Hours = { id: string; name: string; from: string; until: string };
type Day = { date: string; weekday: string; today: boolean; opens: string | null; closes: string | null; notice: string | null; openNow: boolean; services: Hours[] };
type Service = { id: string; name: string; price: string; bring: string[]; notNeeded: string[]; takes: string; next: { date: string; weekday: string; from: string; until: string }[] };
export type Clinic = {
  SERVICES: { id: string }[];
  clinicNow(): { date: string; time: string };
  addDays(date: string, days: number): string;
  readDay(date: string): Day;
  readService(id: string): Service;
};

const dayOfMonth = (date: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));

export function App({ clinic }: { clinic: Clinic }) {
  const [now, setNow] = useState(clinic.clinicNow);
  useEffect(() => {
    const timer = setInterval(() => setNow(clinic.clinicNow()), 30_000);
    return () => clearInterval(timer);
  }, [clinic]);
  const week = Array.from({ length: 7 }, (_, ahead) => clinic.readDay(clinic.addDays(now.date, ahead)));
  return (
    <main>
      <Door week={week} time={now.time} />
      <Week key={now.date} week={week} />
      <Services services={clinic.SERVICES.map(({ id }) => clinic.readService(id))} />
      <section className="bg-lilac py-14" aria-labelledby="go-once">
        <div className="wrap grid items-center gap-6 md:grid-cols-[1fr_auto]">
          <div>
            <h2 id="go-once" className="text-3xl font-bold leading-tight">Ask before you set out</h2>
            <p className="mt-3 max-w-[58ch]">Go Once can ask this clinic for you. It reads the same hours, notices and prices you see here, and tells you what to bring. It can't book or see your records.</p>
          </div>
          <Button asChild className="h-13 rounded-lg px-7 text-base"><a href="https://go-once-flame.vercel.app/#assistant">Ask on Go Once</a></Button>
        </div>
      </section>
    </main>
  );
}

function Door({ week: [today, ...later], time }: { week: Day[]; time: string }) {
  const next = later.find((day) => day.opens)!;
  const before = !today.openNow && today.opens && time < today.opens;
  const line = today.openNow ? `until ${today.closes} today` : before ? `opens at ${today.opens} today` : `opens ${next.weekday} at ${next.opens}`;
  return (
    <header className="bg-lilac">
      <div className="wrap grid items-center gap-10 pb-16 pt-10 md:grid-cols-2 md:pb-20">
        <div>
          <p className="flex items-center gap-3 text-xl font-bold"><img src="./img/icon.svg" alt="" className="size-10" /> Marigold Clinic</p>
          <h1 className="mt-8 text-[clamp(2.5rem,6vw,4.25rem)] font-extrabold leading-[1.02] tracking-tight">Check the door before you leave home.</h1>
          <p className="mt-5 max-w-[42ch] text-xl">See if we're open, what's wrong today and what to bring.</p>
        </div>
        <div className="sign" role="status">
          <svg viewBox="0 0 380 84" preserveAspectRatio="none" aria-hidden><path d="M60 84 190 0l130 84" fill="none" stroke="var(--plum)" strokeWidth="4" /></svg>
          <div className={`sign-board ${today.openNow ? "" : "shut"}`}>
            <p className="text-7xl font-extrabold tracking-tight sm:text-8xl">{today.openNow ? "Open" : "Closed"}</p>
            <p className="mt-2 text-xl font-semibold">{line}</p>
          </div>
        </div>
      </div>
      {today.notice && <div className="bg-marigold py-4"><p className="wrap text-lg font-semibold">Today: {today.notice}</p></div>}
    </header>
  );
}

function Week({ week }: { week: Day[] }) {
  return (
    <section className="wrap py-16" aria-labelledby="week">
      <h2 id="week" className="text-4xl font-bold tracking-tight">The next seven days</h2>
      <Tabs defaultValue={week[0].date} className="mt-6 gap-0">
        <div className="-mx-5 overflow-x-auto px-5">
          <TabsList className="h-auto w-full min-w-[640px] gap-1 rounded-none border-b-2 border-plum bg-transparent p-0">
            {week.map((day) => (
              <TabsTrigger key={day.date} value={day.date} className="h-auto min-h-16 flex-col gap-0 rounded-b-none rounded-t-lg text-base text-plum data-[state=active]:bg-plum data-[state=active]:text-white data-[state=active]:shadow-none">
                <span className="font-bold">{day.today ? "Today" : day.weekday.slice(0, 3)}</span>
                <span className="text-sm">{day.opens ? dayOfMonth(day.date) : "Closed"}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        {week.map((day) => (
          <TabsContent key={day.date} value={day.date} className="pt-7">
            <div className="grid gap-8 md:min-h-64 md:grid-cols-[1fr_1.4fr]">
              <div>
                <h3 className="text-lg font-semibold">{day.weekday}, {dayOfMonth(day.date)}</h3>
                <p className="mt-1 text-4xl font-bold tabular-nums">{day.opens ? `${day.opens} to ${day.closes}` : "Closed"}</p>
                {day.notice && day.opens && <p className="mt-5 max-w-[40ch] rounded-lg bg-marigold px-4 py-3 font-semibold">{day.notice}</p>}
              </div>
              {day.services.length > 0 && (
                <table className="h-fit w-full text-left">
                  <caption className="sr-only">What runs on {day.weekday}</caption>
                  <tbody className="divide-y divide-border">
                    {day.services.map((service) => (
                      <tr key={service.id}><th scope="row" className="py-3.5 text-lg font-semibold">{service.name}</th><td className="py-3.5 text-right text-lg tabular-nums">{service.from} to {service.until}</td></tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </section>
  );
}

function Services({ services }: { services: Service[] }) {
  return (
    <section className="wrap pb-20" aria-labelledby="bring">
      <h2 id="bring" className="text-4xl font-bold tracking-tight">What to bring</h2>
      <ul className="mt-6 border-t-2 border-plum">
        {services.map((service) => (
          <li key={service.id} className="grid gap-x-10 gap-y-4 border-b border-border py-7 md:grid-cols-[1fr_1.5fr_1fr]">
            <div>
              <h3 className="text-2xl font-bold">{service.name}</h3>
              <p className="mt-1 text-xl font-semibold text-leaf">{service.price}</p>
            </div>
            <div>
              <ul className="list-disc space-y-1 pl-5 font-medium marker:text-marigold">{service.bring.map((item) => <li key={item}>{item}</li>)}</ul>
              <p className="mt-3 text-muted-foreground">You don't need: {service.notNeeded.map((item, i) => (i ? item[0].toLowerCase() + item.slice(1) : item)).join(", ")}</p>
            </div>
            <div>
              {service.next[0] && <p className="font-semibold">Next: {service.next[0].weekday}, {service.next[0].from} to {service.next[0].until}</p>}
              <p className="mt-1 text-muted-foreground">{service.takes}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
