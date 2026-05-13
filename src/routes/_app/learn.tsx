import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Lock, Play, Coins, Flame, Loader2 } from "lucide-react";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useProfile, useInvalidateProfile } from "@/hooks/use-profile";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/learn")({
  head: () => ({ meta: [{ title: "Learn — GULLAK" }] }),
  component: Learn,
});

type Lesson = { slug: string; title: string; body: string; reward: number };
type Section = { level: string; lessons: Lesson[] };

const PATH: Section[] = [
  {
    level: "Beginner",
    lessons: [
      { slug: "what-is-money", title: "What is Money?", reward: 20,
        body: "Money is a tool for trading value. Three jobs: medium of exchange, unit of account, store of value. Knowing this changes how you treat each rupee — it's not just paper, it's stored time and effort." },
      { slug: "saving-101", title: "Saving 101", reward: 20,
        body: "Pay yourself first. Before bills or shopping, move 10–20% of any income into a separate savings account. Automate it on payday so you never see it. Tiny amounts compound — ₹500/month at 8% becomes ₹91k in 10 years." },
      { slug: "budgeting-basics", title: "Budgeting basics", reward: 20,
        body: "Try the 50/30/20 rule: 50% needs, 30% wants, 20% savings & debt repayment. Track for 30 days using the Tracker tab — you'll spot leaks (subscriptions, eating out) you didn't know existed." },
      { slug: "risk-basics", title: "Risk basics", reward: 30,
        body: "Higher returns = higher risk. Always. A bank FD is safe but slow. Stocks can grow fast but drop too. Match risk to time horizon: short-term goals → safe, long-term (10+ years) → can take more risk." },
      { slug: "intro-to-stocks", title: "Intro to Stocks", reward: 30,
        body: "A stock is a tiny ownership slice of a company. If the company grows, your slice is worth more. Try buying virtual shares of RELIANCE or TCS in the Trade tab — same prices as real markets." },
    ],
  },
  {
    level: "Intermediate",
    lessons: [
      { slug: "profit-and-loss", title: "Profit & Loss", reward: 40,
        body: "P&L is just (current value − what you paid). Unrealized P&L = on paper. Realized P&L = after you sell. Don't confuse the two — paper losses recover, but panic-selling locks them in." },
      { slug: "reading-charts", title: "Reading charts", reward: 40,
        body: "Candlesticks show open, high, low, close in one shape. Green = up day, red = down day. Volume shows how many shares traded — high volume on a move means it's significant." },
      { slug: "mutual-funds", title: "Mutual funds", reward: 40,
        body: "A mutual fund pools your money with others and a manager invests it across many stocks. Diversification = lower risk than picking one stock. Index funds (low fees) usually beat actively-managed ones long-term." },
    ],
  },
  {
    level: "Advanced",
    lessons: [
      { slug: "portfolio-theory", title: "Portfolio theory", reward: 60,
        body: "Don't put all eggs in one basket. Mix uncorrelated assets (equity + debt + gold) so when one zigs the other zags. Rebalance once a year back to your target mix." },
      { slug: "options-101", title: "Options 101", reward: 60,
        body: "Options are contracts giving the right (not duty) to buy/sell at a fixed price. Powerful but risky — most retail traders lose money on options. Master stocks first, then revisit." },
    ],
  },
];

function Learn() {
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const invalidateProfile = useInvalidateProfile();
  const qc = useQueryClient();
  const [active, setActive] = useState<Lesson | null>(null);
  const [busy, setBusy] = useState(false);

  const { data: completedSet = new Set<string>() } = useQuery({
    queryKey: ["lesson-progress", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase.from("lesson_progress").select("lesson_slug");
      return new Set((data ?? []).map((r) => r.lesson_slug));
    },
  });

  // Compute first non-completed lesson across the whole path = "current"
  const flatSlugs = PATH.flatMap((s) => s.lessons.map((l) => l.slug));
  const currentSlug = flatSlugs.find((s) => !completedSet.has(s));

  async function complete(l: Lesson) {
    if (!user) return;
    setBusy(true);
    try {
      const { error } = await supabase.from("lesson_progress").insert({
        user_id: user.id, lesson_slug: l.slug,
      });
      if (error && !error.message.includes("duplicate")) throw error;

      // Award coins + xp
      const { error: pErr } = await supabase
        .from("profiles")
        .update({
          coins: (profile?.coins ?? 0) + l.reward,
          xp: (profile?.xp ?? 0) + l.reward * 5,
        })
        .eq("id", user.id);
      if (pErr) throw pErr;

      toast.success(`+${l.reward} coins · +${l.reward * 5} XP`);
      qc.invalidateQueries({ queryKey: ["lesson-progress", user?.id] });
      invalidateProfile();
      setActive(null);
    } catch (err: any) {
      toast.error(err.message ?? "Could not save progress");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Your learning path</h1>
          <p className="text-foreground/65 mt-1">Bite-sized lessons. Earn real coins as you go.</p>
        </div>
        <div className="flex gap-3">
          <div className="rounded-2xl bg-card border border-border px-4 py-2.5 flex items-center gap-2 shadow-card">
            <Flame className="size-4 text-loss" />
            <span className="font-bold">{profile?.streak_days ?? 0}</span>
            <span className="text-xs text-muted-foreground">streak</span>
          </div>
          <div className="rounded-2xl bg-card border border-border px-4 py-2.5 flex items-center gap-2 shadow-card">
            <Coins className="size-4 text-primary" />
            <span className="font-bold">{(profile?.coins ?? 0).toLocaleString()}</span>
          </div>
        </div>
      </div>

      {PATH.map((section, sIdx) => {
        // Lock entire section if previous section's lessons aren't all done
        const prevSection = PATH[sIdx - 1];
        const sectionLocked = prevSection
          ? !prevSection.lessons.every((l) => completedSet.has(l.slug))
          : false;

        return (
          <div key={section.level}>
            <div className="text-xs font-bold uppercase tracking-widest text-primary mb-3">
              {section.level} {sectionLocked && <span className="text-muted-foreground">· locked</span>}
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {section.lessons.map((l) => {
                const done = completedSet.has(l.slug);
                const isCurrent = !done && !sectionLocked && l.slug === currentSlug;
                const locked = sectionLocked || (!done && !isCurrent);
                const state = done ? "done" : isCurrent ? "current" : "locked";

                return (
                  <button
                    key={l.slug}
                    disabled={locked}
                    onClick={() => setActive(l)}
                    className={[
                      "text-left rounded-3xl border p-5 shadow-card transition-all",
                      state === "current" && "bg-card border-primary/40 shadow-glow hover:-translate-y-0.5",
                      state === "done" && "bg-card border-border hover:border-accent",
                      state === "locked" && "bg-card/60 border-border opacity-60 cursor-not-allowed",
                    ].filter(Boolean).join(" ")}
                  >
                    <div className={[
                      "size-11 rounded-2xl grid place-items-center mb-3",
                      state === "done" && "bg-accent text-accent-foreground",
                      state === "current" && "gradient-primary text-primary-foreground",
                      state === "locked" && "bg-muted text-muted-foreground",
                    ].filter(Boolean).join(" ")}>
                      {state === "done" ? <CheckCircle2 className="size-5" /> :
                       state === "current" ? <Play className="size-5" /> :
                       <Lock className="size-5" />}
                    </div>
                    <div className="font-bold">{l.title}</div>
                    <div className="text-xs text-foreground/55 mt-1">
                      {state === "done" ? `Completed · +${l.reward} coins` :
                       state === "current" ? `Continue · earn ${l.reward} coins` :
                       "Locked"}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      <Dialog open={!!active} onOpenChange={(o) => !o && setActive(null)}>
        <DialogContent className="rounded-3xl max-w-lg">
          <DialogHeader><DialogTitle>{active?.title}</DialogTitle></DialogHeader>
          <p className="text-foreground/80 leading-relaxed">{active?.body}</p>
          <DialogFooter>
            {active && completedSet.has(active.slug) ? (
              <Button variant="secondary" onClick={() => setActive(null)} className="rounded-full w-full">
                Already completed
              </Button>
            ) : (
              <Button onClick={() => active && complete(active)} disabled={busy} className="rounded-full w-full">
                {busy && <Loader2 className="size-4 animate-spin mr-2" />}
                Mark complete · +{active?.reward} coins
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
