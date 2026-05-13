import { createFileRoute } from "@tanstack/react-router";
import { TrendingUp, TrendingDown, Minus, Sparkles } from "lucide-react";

export const Route = createFileRoute("/_app/news")({
  head: () => ({ meta: [{ title: "News — GULLAK" }] }),
  component: News,
});

const news = [
  {
    title: "RBI keeps repo rate unchanged at 6.5%",
    summary: "Central bank holds rates steady, citing stable inflation outlook.",
    why: "Loan EMIs and FD rates likely to stay where they are.",
    sentiment: "neutral",
  },
  {
    title: "IT stocks rally as Infosys posts strong Q3 results",
    summary: "Infosys beat expectations on revenue and raised its FY guidance.",
    why: "Your TCS and Infosys holdings could see positive movement.",
    sentiment: "positive",
  },
  {
    title: "Fuel prices may rise next week",
    summary: "Global crude trends suggest a 3-5% bump at the pump.",
    why: "Your travel expenses could go up — consider adjusting your budget.",
    sentiment: "negative",
  },
  {
    title: "Reliance announces new retail expansion",
    summary: "Reliance plans to open 1,000 new stores across tier-2 cities.",
    why: "Could be a long-term tailwind for RELIANCE stock.",
    sentiment: "positive",
  },
];

const tone: Record<string, { label: string; cls: string; Icon: any }> = {
  positive: { label: "Positive", cls: "bg-profit/15 text-profit", Icon: TrendingUp },
  negative: { label: "Negative", cls: "bg-loss/15 text-loss", Icon: TrendingDown },
  neutral:  { label: "Neutral",  cls: "bg-muted text-muted-foreground", Icon: Minus },
};

function News() {
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Today, decoded</h1>
        <p className="text-foreground/65 mt-1">Finance news — explained for you, not at you.</p>
      </div>

      <div className="grid gap-4">
        {news.map((n) => {
          const t = tone[n.sentiment];
          return (
            <article key={n.title} className="rounded-3xl bg-card border border-border p-6 shadow-card hover:shadow-glow transition-all">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-bold text-lg leading-snug flex-1">{n.title}</h3>
                <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold inline-flex items-center gap-1.5 ${t.cls}`}>
                  <t.Icon className="size-3" /> {t.label}
                </span>
              </div>
              <p className="text-sm text-foreground/70 mt-2 leading-relaxed">{n.summary}</p>
              <div className="mt-4 rounded-2xl bg-secondary/60 border border-border p-3.5 flex gap-2.5">
                <Sparkles className="size-4 text-primary shrink-0 mt-0.5" />
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-widest text-primary">Why this matters</div>
                  <div className="text-sm mt-0.5">{n.why}</div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
