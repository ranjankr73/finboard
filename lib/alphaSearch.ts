export async function searchSymbols(query: string): Promise<any[]> {
  if (!query || query.length < 2) return [];

  const url = `https://www.alphavantage.co/query?function=SYMBOL_SEARCH&keywords=${query}&apikey=demo`;

  const data = await fetch(url).then((r) => r.json());

  if (!data.bestMatches) return [];

  return data.bestMatches.map((m: any) => ({
    symbol: m["1. symbol"],
    name: m["2. name"],
    type: m["3. type"],
    region: m["4. region"],
    currency: m["8. currency"],
  }));
}
