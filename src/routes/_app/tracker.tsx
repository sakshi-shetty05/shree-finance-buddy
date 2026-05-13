import { createFileRoute } from "@tanstack/react-router";
import { UtensilsCrossed, Bus, ShoppingBag, Tv, Receipt, PiggyBank, Plus } from "lucide-react";

export const Route = createFileRoute("/_app/tracker")({
  head: () => ({ meta: [{ title: "Tracker — GULLAK" }] }),
  component: Tracker,
});

const cats = [
  { icon: UtensilsCrossed, name: "Food", spent: 4200, color: "bg-loss/15 text-loss", bar: "bg-loss" },
  { icon: Bus, name: "Travel", spent: 2100, color: "bg-primary/15 text-primary", bar: "bg-primary" },
  { icon: ShoppingBag, name: "Shopping", spent: 3400, color: "bg-accent/40 text-accent-foreground", bar: "bg-accent" },
  { icon: Tv, name: "Entertainment", spent: 900, color: "bg-secondary text-secondary-foreground", bar: "bg-secondary" },
  { icon: Receipt, name: "Bills", spent: 1800, color: "bg-muted text-muted-foreground", bar: "bg-muted-foreground" },
];
const total = cats.reduce((s, c) => s + c.spent, 0);
const budget = 18000;

function Tracker() {
  const pct = Math.round((total / budget) * 100);
  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Your money this month</h1>
          <p className="text-foreground/65 mt-1">Spent ₹{total.toLocaleString()} of ₹{budget.toLocaleString()}.</p>
        </div>
        <button className="rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm font-semibold shadow-soft inline-flex items-center gap-2">
          <Plus className="size-4" /> Add expense
        </button>
      </div>

      {/* Budget bar */}
      <div className="rounded-3xl bg-card border border-border p-6 shadow-card">
        <div className="flex justify-between text-sm font-medium">
          <span>Monthly budget</span>
          <span className="text-foreground/60">{pct}% used</span>
        </div>
        <div className="h-3 mt-3 rounded-full bg-secondary overflow-hidden">
          <div className="h-full gradient-primary rounded-full" style={{ width: `${pct}%` }} />
        </div>
        <div className="mt-3 text-sm text-foreground/65">
          You still have <span className="font-bold text-profit">₹{(budget - total).toLocaleString()}</span> for safe spending.
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Categories */}
        <div className="lg:col-span-2 rounded-3xl bg-card border border-border p-6 shadow-card">
          <h3 className="font-bold text-lg mb-4">Categories</h3>
          <div className="space-y-4">
            {cats.map((c) => {
              const w = Math.round((c.spent / total) * 100);
              return (
                <div key={c.name}>
                  <div className="flex items-center gap-3">
                    <div className={`size-10 rounded-2xl grid place-items-center ${c.color}`}>
                      <c.icon className="size-4" />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between text-sm">
                        <span className="font-semibold">{c.name}</span>
                        <span className="text-foreground/60">₹{c.spent.toLocaleString()}</span>
                      </div>
                      <div className="h-1.5 mt-1.5 rounded-full bg-secondary overflow-hidden">
                        <div className={`h-full ${c.bar}`} style={{ width: `${w}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Savings */}
        <div className="rounded-3xl gradient-primary text-primary-foreground p-6 shadow-glow">
          <div className="size-12 rounded-2xl bg-white/15 grid place-items-center mb-3">
            <PiggyBank className="size-6" />
          </div>
          <div className="text-xs uppercase tracking-widest opacity-80">Saved this month</div>
          <div className="text-4xl font-extrabold mt-1">₹5,600</div>
          <p className="text-sm opacity-90 mt-3 leading-relaxed">
            Nice work — that's 23% of your income. Aim for 30% next month.
          </p>
        </div>
      </div>
    </div>
  );
}
