import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import { TrendingUp, TrendingDown, Coins, Loader2 } from "lucide-react";
import { getQuotes, type Quote } from "@/lib/stocks.functions";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useProfile, useInvalidateProfile } from "@/hooks/use-profile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/trade")({
  head: () => ({ meta: [{ title: "Trade — GULLAK" }] }),
  component: Trade,
});

const WATCHLIST = [
  "RELIANCE.NS", "TCS.NS", "INFY.NS", "HDFCBANK.NS", "ITC.NS", "WIPRO.NS",
  "ICICIBANK.NS", "SBIN.NS", "BHARTIARTL.NS", "TATAMOTORS.NS",
];

type Holding = { symbol: string; shares: number; avg_price: number };

function Trade() {
  const fetchQuotes = useServerFn(getQuotes);
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const invalidateProfile = useInvalidateProfile();
  const qc = useQueryClient();

  const { data: quotesData, isLoading: loadingQuotes } = useQuery({
    queryKey: ["quotes", WATCHLIST],
    queryFn: () => fetchQuotes({ data: { symbols: WATCHLIST } }),
    refetchInterval: 60_000,
  });

  const { data: holdings = [] } = useQuery({
    queryKey: ["portfolio", user?.id],
    enabled: !!user,
    queryFn: async (): Promise<Holding[]> => {
      const { data, error } = await supabase
        .from("portfolio")
        .select("symbol, shares, avg_price")
        .gt("shares", 0);
      if (error) throw error;
      return (data ?? []) as Holding[];
    },
  });

  const quotes: Quote[] = quotesData?.quotes ?? [];
  const quoteMap = useMemo(
    () => Object.fromEntries(quotes.map((q) => [q.symbol, q])),
    [quotes],
  );

  const portfolioValue = holdings.reduce((sum, h) => {
    const q = quoteMap[h.symbol];
    return sum + h.shares * (q?.price ?? h.avg_price);
  }, 0);

  const investedValue = holdings.reduce((sum, h) => sum + h.shares * h.avg_price, 0);
  const pnl = portfolioValue - investedValue;
  const pnlPct = investedValue > 0 ? (pnl / investedValue) * 100 : 0;

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Practice market</h1>
          <p className="text-foreground/65 mt-1">Live NSE prices. Trade with virtual cash. Zero real money risk.</p>
        </div>
        <div className="rounded-2xl bg-card border border-border px-4 py-2.5 flex items-center gap-2 shadow-card">
          <Coins className="size-4 text-primary" />
          <span className="text-xs text-muted-foreground">Virtual cash</span>
          <span className="font-bold">₹{Number(profile?.virtual_cash ?? 0).toLocaleString()}</span>
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="rounded-3xl bg-card border border-border p-5 shadow-card">
          <div className="text-xs text-muted-foreground">Portfolio value</div>
          <div className="text-2xl font-extrabold mt-1">
            ₹{portfolioValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </div>
        </div>
        <div className="rounded-3xl bg-card border border-border p-5 shadow-card">
          <div className="text-xs text-muted-foreground">Total P&amp;L</div>
          <div className={`text-2xl font-extrabold mt-1 ${pnl >= 0 ? "text-profit" : "text-loss"}`}>
            {pnl >= 0 ? "+" : ""}₹{pnl.toLocaleString(undefined, { maximumFractionDigits: 0 })}{" "}
            <span className="text-sm">({pnlPct.toFixed(2)}%)</span>
          </div>
        </div>
        <div className="rounded-3xl bg-card border border-border p-5 shadow-card">
          <div className="text-xs text-muted-foreground">Holdings</div>
          <div className="text-2xl font-extrabold mt-1">{holdings.length}</div>
        </div>
      </div>

      {/* Holdings */}
      {holdings.length > 0 && (
        <div className="rounded-3xl bg-card border border-border p-6 shadow-card">
          <h3 className="font-bold text-lg mb-4">Your holdings</h3>
          <div className="space-y-2">
            {holdings.map((h) => {
              const q = quoteMap[h.symbol];
              const cur = q?.price ?? h.avg_price;
              const value = h.shares * cur;
              const change = (cur - h.avg_price) * h.shares;
              const up = change >= 0;
              return (
                <div key={h.symbol} className="flex items-center justify-between p-3 rounded-2xl hover:bg-secondary/50">
                  <div>
                    <div className="font-bold">{h.symbol.replace(".NS", "")}</div>
                    <div className="text-xs text-muted-foreground">
                      {h.shares} sh · avg ₹{Number(h.avg_price).toFixed(2)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">₹{value.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
                    <div className={`text-xs ${up ? "text-profit" : "text-loss"}`}>
                      {up ? "+" : ""}₹{change.toFixed(0)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Watchlist */}
      <div className="rounded-3xl bg-card border border-border p-6 shadow-card">
        <h3 className="font-bold text-lg mb-4">Watchlist</h3>
        {quotesData?.error && (
          <div className="rounded-xl bg-loss/10 border border-loss/30 text-loss p-3 text-sm mb-4">
            {quotesData.error}
          </div>
        )}
        <div className="space-y-2">
          {loadingQuotes && Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-16 rounded-2xl" />
          ))}
          {quotes.map((q) => {
            const up = q.change >= 0;
            return (
              <div key={q.symbol} className="flex items-center justify-between p-3 rounded-2xl hover:bg-secondary/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`size-10 rounded-2xl grid place-items-center ${up ? "bg-profit/15 text-profit" : "bg-loss/15 text-loss"}`}>
                    {up ? <TrendingUp className="size-4" /> : <TrendingDown className="size-4" />}
                  </div>
                  <div>
                    <div className="font-bold">{q.symbol.replace(".NS", "")}</div>
                    <div className="text-xs text-muted-foreground line-clamp-1">{q.shortName}</div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="font-bold">₹{q.price.toFixed(2)}</div>
                    <div className={`text-xs ${up ? "text-profit" : "text-loss"}`}>
                      {up ? "+" : ""}{q.changePercent.toFixed(2)}%
                    </div>
                  </div>
                  <TradeDialog
                    quote={q}
                    profile={profile}
                    holding={holdings.find((h) => h.symbol === q.symbol)}
                    onDone={() => {
                      qc.invalidateQueries({ queryKey: ["portfolio", user?.id] });
                      invalidateProfile();
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function TradeDialog({
  quote, profile, holding, onDone,
}: {
  quote: Quote;
  profile: any;
  holding?: Holding;
  onDone: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [shares, setShares] = useState("1");
  const [busy, setBusy] = useState(false);
  const { user } = useAuth();

  const qty = Math.max(0, Number(shares) || 0);
  const total = qty * quote.price;
  const cash = Number(profile?.virtual_cash ?? 0);
  const ownedShares = holding?.shares ?? 0;
  const canTrade =
    qty > 0 && (side === "buy" ? total <= cash : qty <= ownedShares);

  async function execute() {
    if (!user || !canTrade) return;
    setBusy(true);
    try {
      // log trade
      const { error: tradeErr } = await supabase.from("trades").insert({
        user_id: user.id, symbol: quote.symbol, side, shares: qty, price: quote.price,
      });
      if (tradeErr) throw tradeErr;

      // update portfolio
      if (side === "buy") {
        const newShares = ownedShares + qty;
        const newAvg = ownedShares > 0
          ? (ownedShares * (holding?.avg_price ?? 0) + total) / newShares
          : quote.price;
        const { error } = await supabase.from("portfolio").upsert({
          user_id: user.id, symbol: quote.symbol, shares: newShares, avg_price: newAvg,
        }, { onConflict: "user_id,symbol" });
        if (error) throw error;
      } else {
        const newShares = ownedShares - qty;
        const { error } = await supabase.from("portfolio").upsert({
          user_id: user.id, symbol: quote.symbol, shares: newShares,
          avg_price: holding?.avg_price ?? quote.price,
        }, { onConflict: "user_id,symbol" });
        if (error) throw error;
      }

      // update virtual cash
      const newCash = side === "buy" ? cash - total : cash + total;
      const { error: profErr } = await supabase
        .from("profiles")
        .update({ virtual_cash: newCash })
        .eq("id", user.id);
      if (profErr) throw profErr;

      toast.success(`${side === "buy" ? "Bought" : "Sold"} ${qty} ${quote.symbol.replace(".NS", "")}`);
      onDone();
      setOpen(false);
    } catch (err: any) {
      toast.error(err.message ?? "Trade failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="secondary" className="rounded-full">Trade</Button>
      </DialogTrigger>
      <DialogContent className="rounded-3xl">
        <DialogHeader>
          <DialogTitle>{quote.symbol.replace(".NS", "")} · ₹{quote.price.toFixed(2)}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="flex gap-2">
            <button
              onClick={() => setSide("buy")}
              className={`flex-1 rounded-full py-2 text-sm font-semibold transition ${side === "buy" ? "bg-profit text-white" : "bg-secondary text-foreground/60"}`}
            >Buy</button>
            <button
              onClick={() => setSide("sell")}
              disabled={ownedShares === 0}
              className={`flex-1 rounded-full py-2 text-sm font-semibold transition ${side === "sell" ? "bg-loss text-white" : "bg-secondary text-foreground/60"} disabled:opacity-40`}
            >Sell</button>
          </div>
          <div>
            <label className="text-xs font-semibold text-muted-foreground">Shares</label>
            <Input type="number" min="1" value={shares} onChange={(e) => setShares(e.target.value)} />
          </div>
          <div className="rounded-2xl bg-secondary p-4 text-sm space-y-1">
            <div className="flex justify-between"><span>Total</span><span className="font-bold">₹{total.toFixed(2)}</span></div>
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{side === "buy" ? "Available cash" : "Owned shares"}</span>
              <span>{side === "buy" ? `₹${cash.toLocaleString()}` : ownedShares}</span>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={execute} disabled={!canTrade || busy} className="rounded-full w-full">
            {busy && <Loader2 className="size-4 animate-spin mr-2" />}
            Confirm {side}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
