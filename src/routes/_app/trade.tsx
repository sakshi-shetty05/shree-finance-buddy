import { createFileRoute } from "@tanstack/react-router";
import { TrendingUp, TrendingDown, Coins } from "lucide-react";

export const Route = createFileRoute("/_app/trade")({
  head: () => ({ meta: [{ title: "Trade — GULLAK" }] }),
  component: Trade,
});

const stocks = [
  { sym: "RELIANCE", name: "Reliance Industries", price: 2845, change: 1.2 },
  { sym: "TCS", name: "Tata Consultancy", price: 3920, change: -0.4 },
  { sym: "INFY", name: "Infosys", price: 1568, change: 0.8 },
  { sym: "HDFCBANK", name: "HDFC Bank", price: 1612, change: 2.1 },
  { sym: "ITC", name: "ITC Ltd.", price: 452, change: -1.1 },
  { sym: "WIPRO", name: "Wipro", price: 478, change: 0.3 },
];

function Trade() {
  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Practice market</h1>
          <p className="text-foreground/65 mt-1">Trade with virtual coins. No real money, no risk.</p>
        </div>
        <div className="rounded-2xl bg-card border border-border px-4 py-2.5 flex items-center gap-2 shadow-card">
          <Coins className="size-4 text-primary" />
          <span className="text-xs text-muted-foreground">Virtual cash</span>
          <span className="font-bold">₹52,800</span>
        </div>
      </div>

      {/* Portfolio summary */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="rounded-3xl bg-card border border-border p-5 shadow-card">
          <div className="text-xs text-muted-foreground">Portfolio value</div>
          <div className="text-2xl font-extrabold mt-1">₹54,920</div>
        </div>
        <div className="rounded-3xl bg-card border border-border p-5 shadow-card">
          <div className="text-xs text-muted-foreground">Today's P&amp;L</div>
          <div className="text-2xl font-extrabold mt-1 text-profit">+₹620</div>
        </div>
        <div className="rounded-3xl bg-card border border-border p-5 shadow-card">
          <div className="text-xs text-muted-foreground">Total returns</div>
          <div className="text-2xl font-extrabold mt-1 text-profit">+4.2%</div>
        </div>
      </div>

      {/* Watchlist */}
      <div className="rounded-3xl bg-card border border-border p-6 shadow-card">
        <h3 className="font-bold text-lg mb-4">Watchlist</h3>
        <div className="divide-y divide-border">
          {stocks.map((s) => {
            const up = s.change >= 0;
            return (
              <div key={s.sym} className="flex items-center gap-4 py-3.5">
                <div className="size-11 rounded-2xl bg-secondary grid place-items-center font-bold text-sm">
                  {s.sym.slice(0, 2)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold truncate">{s.sym}</div>
                  <div className="text-xs text-foreground/60 truncate">{s.name}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold">₹{s.price.toLocaleString()}</div>
                  <div className={`text-xs flex items-center justify-end gap-0.5 ${up ? "text-profit" : "text-loss"}`}>
                    {up ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}
                    {up ? "+" : ""}{s.change}%
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="rounded-xl bg-primary text-primary-foreground px-3.5 py-1.5 text-xs font-semibold">Buy</button>
                  <button className="rounded-xl bg-secondary text-secondary-foreground px-3.5 py-1.5 text-xs font-semibold">Sell</button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
