import { createFileRoute, Link } from "@tanstack/react-router";
import { Coins, Flame, Trophy, TrendingUp, GraduationCap, Wallet, Newspaper, ArrowRight } from "lucide-react";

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
  const quickLinks = [
    { to: "/learn", icon: GraduationCap, title: "Continue Learning", desc: "Lesson 4 · Risk basics", tint: "bg-primary/10 text-primary" },
    { to: "/tracker", icon: Wallet, title: "Log an expense", desc: "₹12,400 spent this month", tint: "bg-accent/40 text-accent-foreground" },
    { to: "/trade", icon: TrendingUp, title: "Practice trading", desc: "Portfolio +4.2%", tint: "bg-secondary text-secondary-foreground" },
    { to: "/news", icon: Newspaper, title: "Today's headlines", desc: "3 stories matter to you", tint: "bg-primary/10 text-primary" },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Hey there 👋</h1>
        <p className="text-foreground/65 mt-1">Here's how your gullak looks today.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat icon={Coins} label="Coins balance" value="1,240" sub="+50 today" accent="bg-primary/10 text-primary" />
        <Stat icon={Flame} label="Day streak" value="7" sub="Keep it going!" accent="bg-loss/15 text-loss" />
        <Stat icon={Trophy} label="XP earned" value="3,420" sub="Level 4" accent="bg-accent/40 text-accent-foreground" />
        <Stat icon={TrendingUp} label="Portfolio" value="₹52,800" sub="+4.2%" accent="bg-profit/15 text-profit" />
      </div>

      {/* Quick actions */}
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

      {/* Insights */}
      <div className="rounded-3xl gradient-primary p-6 md:p-8 text-primary-foreground shadow-glow">
        <div className="text-xs font-bold uppercase tracking-widest opacity-80">Shree's insight</div>
        <h3 className="text-2xl md:text-3xl font-extrabold mt-2 max-w-xl">
          You've spent 70% on Food this month. Try cooking twice a week to save ₹1,200.
        </h3>
        <div className="mt-5 flex gap-3">
          <Link to="/tracker" className="rounded-full bg-card text-foreground px-5 py-2.5 text-sm font-semibold shadow-soft">View tracker</Link>
        </div>
      </div>
    </div>
  );
}
