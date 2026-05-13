import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { UtensilsCrossed, Bus, ShoppingBag, Tv, Receipt, PiggyBank, Plus, Loader2, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useProfile } from "@/hooks/use-profile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/tracker")({
  head: () => ({ meta: [{ title: "Tracker — GULLAK" }] }),
  component: Tracker,
});

const CATEGORIES = [
  { key: "Food", icon: UtensilsCrossed, color: "bg-loss/15 text-loss", bar: "bg-loss" },
  { key: "Travel", icon: Bus, color: "bg-primary/15 text-primary", bar: "bg-primary" },
  { key: "Shopping", icon: ShoppingBag, color: "bg-accent/40 text-accent-foreground", bar: "bg-accent" },
  { key: "Entertainment", icon: Tv, color: "bg-secondary text-secondary-foreground", bar: "bg-secondary" },
  { key: "Bills", icon: Receipt, color: "bg-muted text-muted-foreground", bar: "bg-muted-foreground" },
];

type Expense = {
  id: string; amount: number; category: string;
  description: string | null; spent_on: string;
};

function Tracker() {
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const qc = useQueryClient();

  const monthStart = useMemo(() => {
    const d = new Date(); d.setDate(1); return d.toISOString().slice(0, 10);
  }, []);

  const { data: expenses = [], isLoading } = useQuery({
    queryKey: ["expenses", user?.id, monthStart],
    enabled: !!user,
    queryFn: async (): Promise<Expense[]> => {
      const { data, error } = await supabase
        .from("expenses").select("*")
        .gte("spent_on", monthStart)
        .order("spent_on", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Expense[];
    },
  });

  const total = expenses.reduce((s, e) => s + Number(e.amount), 0);
  const budget = Number(profile?.monthly_budget ?? 18000);
  const pct = Math.min(100, Math.round((total / budget) * 100));
  const remaining = Math.max(0, budget - total);

  const byCategory = CATEGORIES.map((c) => ({
    ...c,
    spent: expenses
      .filter((e) => e.category === c.key)
      .reduce((s, e) => s + Number(e.amount), 0),
  }));
  const maxCat = Math.max(...byCategory.map((c) => c.spent), 1);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Your money this month</h1>
          <p className="text-foreground/65 mt-1">
            Spent ₹{total.toLocaleString()} of ₹{budget.toLocaleString()}.
          </p>
        </div>
        <AddExpenseDialog onAdded={() => qc.invalidateQueries({ queryKey: ["expenses", user?.id] })} />
      </div>

      <div className="rounded-3xl bg-card border border-border p-6 shadow-card">
        <div className="flex justify-between text-sm font-medium">
          <span>Monthly budget</span>
          <span className="text-foreground/60">{pct}% used</span>
        </div>
        <div className="h-3 mt-3 rounded-full bg-secondary overflow-hidden">
          <div className="h-full gradient-primary rounded-full transition-all" style={{ width: `${pct}%` }} />
        </div>
        <div className="mt-3 text-sm text-foreground/65">
          You still have <span className="font-bold text-profit">₹{remaining.toLocaleString()}</span> for safe spending.
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-3xl bg-card border border-border p-6 shadow-card">
          <h3 className="font-bold text-lg mb-4">By category</h3>
          <div className="space-y-4">
            {byCategory.map((c) => {
              const w = Math.round((c.spent / maxCat) * 100);
              return (
                <div key={c.key}>
                  <div className="flex items-center gap-3">
                    <div className={`size-10 rounded-2xl grid place-items-center ${c.color}`}>
                      <c.icon className="size-4" />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between text-sm">
                        <span className="font-semibold">{c.key}</span>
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

        <div className="rounded-3xl gradient-primary text-primary-foreground p-6 shadow-glow">
          <div className="size-12 rounded-2xl bg-white/15 grid place-items-center mb-3">
            <PiggyBank className="size-6" />
          </div>
          <div className="text-xs uppercase tracking-widest opacity-80">Saved this month</div>
          <div className="text-4xl font-extrabold mt-1">₹{remaining.toLocaleString()}</div>
          <p className="text-sm opacity-90 mt-3 leading-relaxed">
            {remaining > budget * 0.3
              ? "Strong! You're on track to save 30%+ of your budget."
              : "Keep going — try to leave at least 20% unspent."}
          </p>
        </div>
      </div>

      {/* Recent */}
      <div className="rounded-3xl bg-card border border-border p-6 shadow-card">
        <h3 className="font-bold text-lg mb-4">Recent expenses</h3>
        {isLoading && <Loader2 className="size-5 animate-spin text-muted-foreground" />}
        {!isLoading && expenses.length === 0 && (
          <p className="text-sm text-foreground/60">No expenses yet — log your first one to get insights.</p>
        )}
        <div className="divide-y divide-border">
          {expenses.slice(0, 10).map((e) => (
            <div key={e.id} className="flex items-center justify-between py-3">
              <div>
                <div className="font-semibold">{e.description || e.category}</div>
                <div className="text-xs text-muted-foreground">
                  {e.category} · {new Date(e.spent_on).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-bold">₹{Number(e.amount).toLocaleString()}</span>
                <button
                  onClick={async () => {
                    await supabase.from("expenses").delete().eq("id", e.id);
                    qc.invalidateQueries({ queryKey: ["expenses", user?.id] });
                  }}
                  className="text-muted-foreground hover:text-loss transition-colors"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function AddExpenseDialog({ onAdded }: { onAdded: () => void }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setBusy(true);
    try {
      const { error } = await supabase.from("expenses").insert({
        user_id: user.id,
        amount: Number(amount),
        category,
        description: description || null,
      });
      if (error) throw error;
      toast.success("Expense logged");
      setAmount(""); setDescription("");
      onAdded();
      setOpen(false);
    } catch (err: any) {
      toast.error(err.message ?? "Could not save");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="rounded-full shadow-soft">
          <Plus className="size-4 mr-1.5" /> Add expense
        </Button>
      </DialogTrigger>
      <DialogContent className="rounded-3xl">
        <DialogHeader><DialogTitle>Log an expense</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <Label>Amount (₹)</Label>
            <Input type="number" step="0.01" min="0" required value={amount} onChange={(e) => setAmount(e.target.value)} />
          </div>
          <div>
            <Label>Category</Label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
            >
              {CATEGORIES.map((c) => <option key={c.key}>{c.key}</option>)}
            </select>
          </div>
          <div>
            <Label>Note (optional)</Label>
            <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Lunch with friends" />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={busy} className="rounded-full w-full">
              {busy && <Loader2 className="size-4 animate-spin mr-2" />} Save expense
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
