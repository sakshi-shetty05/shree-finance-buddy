import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Newspaper, ExternalLink, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { getFinanceNews } from "@/lib/news.functions";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/_app/news")({
  head: () => ({ meta: [{ title: "News — GULLAK" }] }),
  component: News,
});

const sentimentStyles = {
  positive: { icon: TrendingUp, label: "Bullish", cls: "bg-profit/15 text-profit" },
  negative: { icon: TrendingDown, label: "Bearish", cls: "bg-loss/15 text-loss" },
  neutral: { icon: Minus, label: "Neutral", cls: "bg-secondary text-secondary-foreground" },
} as const;

function News() {
  const fetchNews = useServerFn(getFinanceNews);
  const { data, isLoading } = useQuery({
    queryKey: ["finance-news"],
    queryFn: () => fetchNews(),
    staleTime: 5 * 60 * 1000,
  });

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Finance, decoded</h1>
        <p className="text-foreground/65 mt-1">
          Live business news from across India — with sentiment so you know if it's good or bad for the market.
        </p>
      </div>

      {data?.error && (
        <div className="rounded-2xl bg-loss/10 border border-loss/30 text-loss p-4 text-sm">
          Couldn't load news: {data.error}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-5">
        {isLoading &&
          Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-56 rounded-3xl" />
          ))}

        {data?.news.map((n) => {
          const s = sentimentStyles[n.sentiment];
          return (
            <a
              key={n.uuid}
              href={n.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-3xl bg-card border border-border overflow-hidden shadow-card hover:shadow-glow hover:-translate-y-0.5 transition-all flex flex-col"
            >
              {n.imageUrl ? (
                <img src={n.imageUrl} alt="" className="w-full h-40 object-cover" loading="lazy" />
              ) : (
                <div className="w-full h-40 bg-gradient-to-br from-primary/20 to-accent/20 grid place-items-center">
                  <Newspaper className="size-10 text-primary/60" />
                </div>
              )}
              <div className="p-5 flex-1 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-foreground/60 uppercase tracking-wide">
                    {n.source}
                  </span>
                  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 ${s.cls}`}>
                    <s.icon className="size-3" /> {s.label}
                  </span>
                </div>
                <h3 className="font-bold text-lg leading-snug line-clamp-3">{n.title}</h3>
                {n.description && (
                  <p className="text-sm text-foreground/65 line-clamp-3">{n.description}</p>
                )}
                <div className="mt-auto flex items-center justify-between text-xs text-foreground/55">
                  <div className="flex flex-wrap gap-1.5">
                    {n.entities.slice(0, 3).map((e) => (
                      <span key={e} className="rounded-md bg-secondary px-2 py-0.5 text-[10px] font-semibold">
                        {e}
                      </span>
                    ))}
                  </div>
                  <ExternalLink className="size-3.5 group-hover:text-primary transition-colors" />
                </div>
              </div>
            </a>
          );
        })}
      </div>

      {!isLoading && data?.news.length === 0 && !data?.error && (
        <div className="text-center py-10 text-foreground/60">No news right now. Check back in a few minutes.</div>
      )}
    </div>
  );
}
