import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Lock, Play, Coins, Flame } from "lucide-react";

export const Route = createFileRoute("/_app/learn")({
  head: () => ({ meta: [{ title: "Learn — GULLAK" }] }),
  component: Learn,
});

const path = [
  { lvl: "Beginner", lessons: [
    { t: "What is Money?", done: true },
    { t: "Saving 101", done: true },
    { t: "Budgeting basics", done: true },
    { t: "Risk basics", done: false, current: true },
    { t: "Intro to Stocks", locked: true },
  ]},
  { lvl: "Intermediate", lessons: [
    { t: "Profit & Loss", locked: true },
    { t: "Reading charts", locked: true },
    { t: "Mutual funds", locked: true },
  ]},
  { lvl: "Advanced", lessons: [
    { t: "Portfolio theory", locked: true },
    { t: "Options 101", locked: true },
  ]},
];

function Learn() {
  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Your learning path</h1>
          <p className="text-foreground/65 mt-1">Bite-sized lessons. Earn coins as you go.</p>
        </div>
        <div className="flex gap-3">
          <div className="rounded-2xl bg-card border border-border px-4 py-2.5 flex items-center gap-2 shadow-card">
            <Flame className="size-4 text-loss" /> <span className="font-bold">7</span> <span className="text-xs text-muted-foreground">streak</span>
          </div>
          <div className="rounded-2xl bg-card border border-border px-4 py-2.5 flex items-center gap-2 shadow-card">
            <Coins className="size-4 text-primary" /> <span className="font-bold">1,240</span>
          </div>
        </div>
      </div>

      {path.map((section) => (
        <div key={section.lvl}>
          <div className="text-xs font-bold uppercase tracking-widest text-primary mb-3">{section.lvl}</div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {section.lessons.map((l: any) => {
              const state = l.done ? "done" : l.current ? "current" : "locked";
              return (
                <div
                  key={l.t}
                  className={[
                    "rounded-3xl border p-5 shadow-card transition-all",
                    state === "current" && "bg-card border-primary/40 shadow-glow",
                    state === "done" && "bg-card border-border",
                    state === "locked" && "bg-card/60 border-border opacity-60",
                  ].filter(Boolean).join(" ")}
                >
                  <div className={[
                    "size-11 rounded-2xl grid place-items-center mb-3",
                    state === "done" && "bg-accent text-accent-foreground",
                    state === "current" && "gradient-primary text-primary-foreground",
                    state === "locked" && "bg-muted text-muted-foreground",
                  ].filter(Boolean).join(" ")}>
                    {state === "done" ? <CheckCircle2 className="size-5" /> : state === "current" ? <Play className="size-5" /> : <Lock className="size-5" />}
                  </div>
                  <div className="font-bold">{l.t}</div>
                  <div className="text-xs text-foreground/55 mt-1">
                    {state === "done" ? "Completed · +20 coins" : state === "current" ? "Continue lesson" : "Locked"}
                  </div>
                  {state === "current" && (
                    <button className="mt-4 w-full rounded-xl bg-primary text-primary-foreground py-2 text-sm font-semibold">Continue</button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
