import { useState } from "react";
import { X, Sparkles } from "lucide-react";
import shree from "@/assets/shree-mascot.png";

const TIPS = [
  "Hi, I'm Shree! Tap me anytime for a finance tip.",
  "Save at least 20% of your income — your future self will thank you.",
  "Never invest in something you don't understand.",
  "Track every expense for 7 days — you'll spot surprising patterns.",
  "Diversify: don't put all your coins in one stock.",
  "A budget isn't a restriction, it's a plan for freedom.",
];

export function ShreeAssistant() {
  const [open, setOpen] = useState(false);
  const [idx, setIdx] = useState(0);
  const tip = TIPS[idx];

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {open && (
        <div className="w-72 rounded-3xl bg-card p-4 shadow-glow border border-border animate-in fade-in slide-in-from-bottom-2">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 text-primary" />
              <span className="font-semibold text-sm">Shree says</span>
            </div>
            <button onClick={() => setOpen(false)} className="text-muted-foreground hover:text-foreground">
              <X className="size-4" />
            </button>
          </div>
          <p className="text-sm leading-relaxed text-foreground/85">{tip}</p>
          <button
            onClick={() => setIdx((i) => (i + 1) % TIPS.length)}
            className="mt-3 text-xs font-semibold text-primary hover:underline"
          >
            Another tip →
          </button>
        </div>
      )}
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Open Shree assistant"
        className="relative size-16 rounded-full bg-card shadow-glow border-2 border-primary/30 hover:scale-105 transition-transform animate-float"
      >
        <img src={shree} alt="Shree mascot" className="size-full object-contain p-1" />
        <span className="absolute -top-1 -right-1 size-4 bg-accent rounded-full border-2 border-background" />
      </button>
    </div>
  );
}
