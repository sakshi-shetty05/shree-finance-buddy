import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Coins, Flame, Trophy, TrendingUp, GraduationCap, Wallet, Newspaper, ArrowRight } from "lucide-react";
import { useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useProfile } from "@/hooks/use-profile";
import { getQuotes } from "@/lib/stocks.functions";

export const Route = createFileRoute("/_app/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — GULLAK" }] }),
  component: Dashboard,
});

function Stat({ icon: Icon, label, value, sub, accent }: any) {
  return (
    <div className="rounded-3xl bg-card border border-border p-5 shadow-card">
      <div className="flex items-center justify-between">
        <div className={`size-10 rounded-2xl grid place-items-center ${accent}`}>
          <Icon className="size-5" />
        </div>
        <div className="text-[11px] text-muted-foreground">{sub}</div>
      </div>
      <div className="mt-4 text-3xl font-extrabold tracking-tight">{value}</div>
      <div className="text-xs text-foreground/60 mt-0.5">{label}</div>
    </div>
  );
}

function Dashboard() {
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const fetchQuotes = useServerFn(getQuotes);

  const monthStart = useMemo(() => {
    const d = new Date(); d.setDate(1); return d.toISOString().slice(0, 10);
  }, []);

  const { data: monthExpenses = [] } = useQuery({
    queryKey: ["expenses-month", user?.id, monthStart],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase.from("expenses")
        .select("amount, category").gte("spent_on", monthStart);
      return data ?? [];
    },
  });

  const { data: holdings = [] } = useQuery({
    queryKey: ["portfolio", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase.from("portfolio")
        .select("symbol, shares, avg_price").gt("shares", 0);
      return (data ?? []) as { symbol: string; shares: number; avg_price: number }[];
    },
  });

  const symbols = holdings.map((h) => h.symbol);
  const { data: quotesData } = useQuery({
    queryKey: ["dash-quotes", symbols],
    enabled: symbols.length > 0,
    queryFn: () => fetchQuotes({ data: { symbols } }),
    refetchInterval: 60_000,
  });
  const quoteMap = Object.fromEntries((quotesData?.quotes ?? []).map((q) => [q.symbol, q]));

  const portfolioValue = holdings.reduce((s, h) => s + h.shares * (quoteMap[h.symbol]?.price ?? h.avg_price), 0);
  const invested = holdings.reduce((s, h) => s + h.shares * h.avg_price, 0);
  const pnlPct = invested > 0 ? ((portfolioValue - invested) / invested) * 100 : 0;

  const monthSpent = monthExpenses.reduce((s, e) => s + Number(e.amount), 0);
  const budget = Number(profile?.monthly_budget ?? 18000);

  // Top spending category for insight
  const byCat: Record<string, number> = {};
  monthExpenses.forEach((e) => { byCat[e.category] = (byCat[e.category] ?? 0) + Number(e.amount); });
  const topCat = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0];
  const topPct = monthSpent > 0 && topCat ? Math.round((topCat[1] / monthSpent) * 100) : 0;

  const greeting = profile?.display_name ? `Hey ${profile.display_name} 👋` : "Hey there 👋";

  const quickLinks = [
    { to: "/learn", icon: GraduationCap, title: "Continue Learning", desc: "Build money skills", tint: "bg-primary/10 text-primary" },
    { to: "/tracker", icon: Wallet, title: "Log an expense", desc: `₹${monthSpent.toLocaleString()} spent this month`, tint: "bg-accent/40 text-accent-foreground" },
    { to: "/trade", icon: TrendingUp, title: "Practice trading", desc: holdings.length ? `Portfolio ${pnlPct >= 0 ? "+" : ""}${pnlPct.toFixed(1)}%` : "Start with virtual cash", tint: "bg-secondary text-secondary-foreground" },
    { to: "/news", icon: Newspaper, title: "Today's headlines", desc: "Live finance news, decoded", tint: "bg-primary/10 text-primary" },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">{greeting}</h1>
        <p className="text-foreground/65 mt-1">Here's how your gullak looks today.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat icon={Coins} label="Coins balance" value={(profile?.coins ?? 0).toLocaleString()} sub="Earn by learning" accent="bg-primary/10 text-primary" />
        <Stat icon={Flame} label="Day streak" value={profile?.streak_days ?? 0} sub="Keep showing up" accent="bg-loss/15 text-loss" />
        <Stat icon={Trophy} label="XP earned" value={(profile?.xp ?? 0).toLocaleString()} sub={`Level ${Math.floor((profile?.xp ?? 0) / 1000) + 1}`} accent="bg-accent/40 text-accent-foreground" />
        <Stat
          icon={TrendingUp}
          label="Portfolio"
          value={`₹${portfolioValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
          sub={holdings.length ? `${pnlPct >= 0 ? "+" : ""}${pnlPct.toFixed(1)}%` : "No holdings"}
          accent={pnlPct >= 0 ? "bg-profit/15 text-profit" : "bg-loss/15 text-loss"}
        />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {quickLinks.map((q) => (
          <Link key={q.to} to={q.to} className="group rounded-3xl bg-card border border-border p-5 shadow-card hover:shadow-glow hover:-translate-y-0.5 transition-all flex items-center gap-4">
            <div className={`size-12 rounded-2xl grid place-items-center ${q.tint}`}>
              <q.icon className="size-5" />
            </div>
            <div className="flex-1">
              <div className="font-bold">{q.title}</div>
              <div className="text-xs text-foreground/60">{q.desc}</div>
            </div>
            <ArrowRight className="size-4 text-foreground/40 group-hover:translate-x-1 transition-transform" />
          </Link>
        ))}
      </div>

      <div className="rounded-3xl gradient-primary p-6 md:p-8 text-primary-foreground shadow-glow">
        <div className="text-xs font-bold uppercase tracking-widest opacity-80">Shree's insight</div>
        <h3 className="text-2xl md:text-3xl font-extrabold mt-2 max-w-xl">
          {topCat
            ? `You've spent ${topPct}% on ${topCat[0]} this month. ${topPct > 50 ? "That's a lot — try to balance it next week." : "Nice balance — keep it steady."}`
            : monthSpent > 0
              ? `You're at ₹${monthSpent.toLocaleString()} of ₹${budget.toLocaleString()} budget.`
              : "Log your first expense to unlock personalized money tips."}
        </h3>
        <div className="mt-5 flex gap-3">
          <Link to="/tracker" className="rounded-full bg-card text-foreground px-5 py-2.5 text-sm font-semibold shadow-soft">Open tracker</Link>
        </div>
      </div>
    </div>
  );
}
