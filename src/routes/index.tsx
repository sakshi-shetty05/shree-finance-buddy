import { createFileRoute, Link } from "@tanstack/react-router";
import { GraduationCap, Wallet, TrendingUp, Newspaper, Sparkles, Coins, ArrowRight, ShieldCheck } from "lucide-react";
import shree from "@/assets/shree-mascot.png";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "GULLAK — Finance made friendly" },
      { name: "description", content: "Learn finance, track money, and practice trading — all guided by Shree, your AI finance companion." },
      { property: "og:title", content: "GULLAK — Finance made friendly" },
      { property: "og:description", content: "A gamified finance ecosystem for first-time earners and curious learners." },
    ],
  }),
  component: Landing,
});

const pillars = [
  { icon: GraduationCap, title: "Learn", desc: "Bite-sized finance lessons. Earn XP and coins like a game.", color: "from-primary/20 to-primary/5" },
  { icon: Wallet, title: "Track", desc: "Smart expense tracking that actually understands your habits.", color: "from-accent/30 to-accent/5" },
  { icon: TrendingUp, title: "Trade", desc: "Practice the market with virtual coins. Zero real-money risk.", color: "from-secondary to-cream" },
  { icon: Newspaper, title: "News", desc: "Finance headlines decoded for beginners — with sentiment & impact.", color: "from-primary/15 to-accent/10" },
];

function Landing() {
  return (
    <div className="min-h-screen">
      {/* Nav */}
      <nav className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="size-10 rounded-xl bg-card shadow-soft overflow-hidden">
            <img src={shree} alt="" className="size-full object-contain" />
          </div>
          <span className="font-bold text-xl tracking-tight">GULLAK</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-foreground/70">
          <a href="#pillars" className="hover:text-foreground">Features</a>
          <a href="#shree" className="hover:text-foreground">Meet Shree</a>
          <a href="#how" className="hover:text-foreground">How it works</a>
        </div>
        <Link to="/dashboard" className="rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm font-semibold shadow-soft hover:shadow-glow transition-all">
          Open app
        </Link>
      </nav>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-6 pt-12 pb-24 grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-card border border-border px-3 py-1.5 text-xs font-medium text-foreground/70 shadow-card mb-6">
            <Sparkles className="size-3.5 text-primary" /> AI-guided finance learning
          </div>
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold leading-[1.05] tracking-tight text-balance">
            Finance, but it finally <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">makes sense.</span>
          </h1>
          <p className="mt-6 text-lg text-foreground/70 max-w-xl leading-relaxed">
            GULLAK turns money into a game. Learn the basics, track your spending, and practice
            real trading — all guided by Shree, your friendly AI finance companion.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/dashboard" className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-6 py-3.5 font-semibold shadow-glow hover:scale-[1.02] transition-transform">
              Start free <ArrowRight className="size-4" />
            </Link>
            <a href="#pillars" className="inline-flex items-center gap-2 rounded-full bg-card border border-border px-6 py-3.5 font-semibold hover:bg-secondary transition-colors">
              See how it works
            </a>
          </div>
          <div className="mt-10 flex items-center gap-6 text-xs text-foreground/60">
            <div className="flex items-center gap-1.5"><ShieldCheck className="size-4 text-primary" /> 100% virtual money</div>
            <div className="flex items-center gap-1.5"><Coins className="size-4 text-primary" /> Earn-as-you-learn</div>
          </div>
        </div>

        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/30 via-accent/20 to-transparent blur-3xl rounded-full" />
          <div className="relative aspect-square max-w-lg mx-auto">
            <img src={shree} alt="Shree, the GULLAK mascot" className="w-full h-full object-contain animate-float drop-shadow-2xl" />
            {/* Floating cards */}
            <div className="absolute top-6 -left-2 rounded-2xl bg-card shadow-glow border border-border p-3 pr-4 flex items-center gap-2.5 animate-wiggle">
              <div className="size-9 rounded-xl gradient-primary grid place-items-center">
                <Coins className="size-4 text-primary-foreground" />
              </div>
              <div className="leading-tight">
                <div className="text-[10px] text-muted-foreground">Coins earned</div>
                <div className="font-bold">+50 today</div>
              </div>
            </div>
            <div className="absolute bottom-10 -right-2 rounded-2xl bg-card shadow-glow border border-border p-3 pr-4 flex items-center gap-2.5">
              <div className="size-9 rounded-xl bg-accent grid place-items-center">
                <TrendingUp className="size-4 text-accent-foreground" />
              </div>
              <div className="leading-tight">
                <div className="text-[10px] text-muted-foreground">Portfolio</div>
                <div className="font-bold text-profit">+4.2%</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pillars */}
      <section id="pillars" className="max-w-7xl mx-auto px-6 py-20">
        <div className="max-w-2xl">
          <div className="text-xs font-bold uppercase tracking-widest text-primary mb-3">Four pillars, one place</div>
          <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-balance">
            Everything you need to grow your money sense.
          </h2>
        </div>
        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {pillars.map((p) => (
            <div key={p.title} className={`rounded-3xl p-6 bg-gradient-to-br ${p.color} border border-border shadow-card hover:shadow-glow hover:-translate-y-1 transition-all`}>
              <div className="size-12 rounded-2xl bg-card shadow-soft grid place-items-center mb-4">
                <p.icon className="size-5 text-primary" />
              </div>
              <h3 className="font-bold text-xl mb-1.5">{p.title}</h3>
              <p className="text-sm text-foreground/65 leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Shree section */}
      <section id="shree" className="max-w-7xl mx-auto px-6 py-20">
        <div className="rounded-[2.5rem] bg-card border border-border shadow-soft p-10 md:p-16 grid md:grid-cols-2 gap-10 items-center">
          <div className="relative">
            <div className="absolute inset-0 bg-accent/30 blur-3xl rounded-full" />
            <img src={shree} alt="" className="relative w-72 mx-auto animate-float" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-primary mb-3">Meet Shree</div>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight">Your friendly AI finance buddy.</h2>
            <p className="mt-5 text-foreground/70 leading-relaxed">
              Shree explains things simply, nudges you when you overspend, warns you on risky trades,
              and celebrates every streak. Always one tap away.
            </p>
            <ul className="mt-6 space-y-2.5 text-sm">
              {["Explains tough concepts in plain language", "Spots spending patterns and suggests savings", "Warns before risky beginner trades"].map((t) => (
                <li key={t} className="flex items-center gap-2.5">
                  <span className="size-5 rounded-full bg-accent grid place-items-center">
                    <Sparkles className="size-3 text-accent-foreground" />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="max-w-7xl mx-auto px-6 py-20">
        <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-center mb-14 text-balance">A simple loop that builds real habits.</h2>
        <div className="grid md:grid-cols-4 gap-4">
          {[
            { n: "01", t: "Learn", d: "Short modules, quizzes, riddles." },
            { n: "02", t: "Earn coins", d: "XP and coins for every lesson." },
            { n: "03", t: "Practice", d: "Use coins to trade virtually." },
            { n: "04", t: "Improve", d: "Get smart insights from Shree." },
          ].map((s) => (
            <div key={s.n} className="rounded-3xl bg-card border border-border p-6 shadow-card">
              <div className="text-5xl font-extrabold bg-gradient-to-br from-primary to-primary/40 bg-clip-text text-transparent">{s.n}</div>
              <div className="font-bold text-lg mt-2">{s.t}</div>
              <div className="text-sm text-foreground/65 mt-1">{s.d}</div>
            </div>
          ))}
        </div>

        <div className="mt-16 rounded-[2rem] gradient-primary p-12 text-center shadow-glow">
          <h3 className="text-3xl md:text-4xl font-extrabold text-primary-foreground text-balance">Ready to fill your gullak?</h3>
          <p className="mt-3 text-primary-foreground/85 max-w-lg mx-auto">Join the friendliest finance community. No fees, no jargon — just learning.</p>
          <Link to="/dashboard" className="inline-flex items-center gap-2 mt-7 rounded-full bg-card text-foreground px-7 py-3.5 font-semibold shadow-soft hover:scale-[1.02] transition-transform">
            Open the app <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      <footer className="max-w-7xl mx-auto px-6 py-10 text-center text-sm text-foreground/50">
        © {new Date().getFullYear()} GULLAK. Finance made simple, safe, and intelligent.
      </footer>
    </div>
  );
}
