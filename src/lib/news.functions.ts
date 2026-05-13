import { createServerFn } from "@tanstack/react-start";

export type NewsItem = {
  uuid: string;
  title: string;
  description: string;
  url: string;
  source: string;
  publishedAt: string;
  imageUrl: string | null;
  sentiment: "positive" | "negative" | "neutral";
  entities: string[];
};

const ENDPOINT = "https://api.marketaux.com/v1/news/all";

export const getFinanceNews = createServerFn({ method: "GET" }).handler(
  async () => {
    const key = process.env.MARKETAUX_API_KEY;
    if (!key) {
      return {
        news: [] as NewsItem[],
        error: "MARKETAUX_API_KEY is not configured",
      };
    }

    const params = new URLSearchParams({
      api_token: key,
      countries: "in",
      filter_entities: "true",
      language: "en",
      limit: "12",
    });

    try {
      const res = await fetch(`${ENDPOINT}?${params.toString()}`);
      if (!res.ok) {
        const body = await res.text();
        console.error("Marketaux error", res.status, body);
        return {
          news: [] as NewsItem[],
          error: `News API ${res.status}`,
        };
      }
      const json = (await res.json()) as { data?: any[] };
      const news: NewsItem[] = (json.data ?? []).map((a) => {
        const sentimentScore = Number(
          a.entities?.[0]?.sentiment_score ?? 0,
        );
        const sentiment: NewsItem["sentiment"] =
          sentimentScore > 0.15
            ? "positive"
            : sentimentScore < -0.15
              ? "negative"
              : "neutral";
        return {
          uuid: a.uuid,
          title: a.title,
          description: a.description ?? a.snippet ?? "",
          url: a.url,
          source: a.source,
          publishedAt: a.published_at,
          imageUrl: a.image_url ?? null,
          sentiment,
          entities: (a.entities ?? [])
            .slice(0, 4)
            .map((e: any) => e.symbol ?? e.name)
            .filter(Boolean),
        };
      });
      return { news, error: null as string | null };
    } catch (err) {
      console.error("getFinanceNews failed", err);
      return {
        news: [] as NewsItem[],
        error: err instanceof Error ? err.message : "Failed to fetch news",
      };
    }
  },
);
