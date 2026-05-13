import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export type Quote = {
  symbol: string;
  shortName: string;
  price: number;
  change: number;
  changePercent: number;
  currency: string;
  previousClose: number;
};

const YAHOO = "https://query1.finance.yahoo.com/v7/finance/quote";

async function yahooQuotes(symbols: string[]): Promise<Quote[]> {
  if (symbols.length === 0) return [];
  const url = `${YAHOO}?symbols=${encodeURIComponent(symbols.join(","))}`;
  const res = await fetch(url, {
    headers: {
      // Yahoo blocks generic clients; mimic a browser UA.
      "User-Agent":
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
      Accept: "application/json",
    },
  });
  if (!res.ok) {
    throw new Error(`Yahoo quote API failed: ${res.status}`);
  }
  const json = (await res.json()) as {
    quoteResponse?: { result?: any[] };
  };
  const items = json.quoteResponse?.result ?? [];
  return items.map((q) => ({
    symbol: q.symbol,
    shortName: q.shortName ?? q.longName ?? q.symbol,
    price: Number(q.regularMarketPrice ?? 0),
    change: Number(q.regularMarketChange ?? 0),
    changePercent: Number(q.regularMarketChangePercent ?? 0),
    currency: q.currency ?? "INR",
    previousClose: Number(q.regularMarketPreviousClose ?? 0),
  }));
}

export const getQuotes = createServerFn({ method: "GET" })
  .inputValidator((input) =>
    z
      .object({
        symbols: z.array(z.string().min(1).max(20)).min(1).max(30),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    try {
      const quotes = await yahooQuotes(data.symbols);
      return { quotes, error: null as string | null };
    } catch (err) {
      console.error("getQuotes failed", err);
      return {
        quotes: [] as Quote[],
        error: err instanceof Error ? err.message : "Failed to fetch quotes",
      };
    }
  });
