import { NextRequest, NextResponse } from 'next/server';

interface TickerResponse {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  type: string;
  source: string;
}

// Map symbols to their data sources
const SYMBOL_MAP: {
  [key: string]: {
    type: string;
    source: string;
    id?: string; // For CoinGecko
    finnhubSymbol?: string; // For Finnhub
  };
} = {
  BTC: { type: 'crypto', source: 'finnhub', finnhubSymbol: 'BINANCE:BTCUSDT' },
  ETH: { type: 'crypto', source: 'coingecko', id: 'ethereum' },
  SOL: { type: 'crypto', source: 'coingecko', id: 'solana' },
  SUI: { type: 'crypto', source: 'coingecko', id: 'sui' },
  ZEC: { type: 'crypto', source: 'coingecko', id: 'zcash' },
  DOGE: { type: 'crypto', source: 'coingecko', id: 'dogecoin' },
  XAUUSD: { type: 'metal', source: 'metals-api' },
  XAGUSD: { type: 'metal', source: 'metals-api' },
  SI: { type: 'future', source: 'finnhub', finnhubSymbol: 'SI' },
  CL: { type: 'future', source: 'finnhub', finnhubSymbol: 'CL' },
  NG: { type: 'future', source: 'finnhub', finnhubSymbol: 'NG' },
  AAPL: { type: 'stock', source: 'finnhub', finnhubSymbol: 'AAPL' },
  MSFT: { type: 'stock', source: 'finnhub', finnhubSymbol: 'MSFT' },
  NVDA: { type: 'stock', source: 'finnhub', finnhubSymbol: 'NVDA' },
  TSLA: { type: 'stock', source: 'finnhub', finnhubSymbol: 'TSLA' },
  GOOGL: { type: 'stock', source: 'finnhub', finnhubSymbol: 'GOOGL' },
};

const FINNHUB_KEY = 'd7us809r01qnv95on420d7us809r01qnv95on42g';
const REQUEST_DELAY = 500; // 500ms between Finnhub requests (reduced for faster overall response)

async function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchFinnhubData(symbol: string): Promise<TickerResponse | null> {
  try {
    const response = await fetch(
      `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${FINNHUB_KEY}`,
      { next: { revalidate: 30 } }
    );

    if (!response.ok) return null;

    const data = await response.json();
    const config = SYMBOL_MAP[symbol];

    if (data.c === 0 || data.c === null) return null;

    return {
      symbol,
      price: data.c,
      change: data.d || 0,
      changePercent: data.dp || 0,
      type: config.type,
      source: 'finnhub',
    };
  } catch (error) {
    console.error(`Finnhub error for ${symbol}:`, error);
    return null;
  }
}

async function fetchCoinGeckoData(symbols: string[]): Promise<TickerResponse[]> {
  try {
    if (symbols.length === 0) return [];

    const ids = symbols
      .map((s) => SYMBOL_MAP[s]?.id)
      .filter(Boolean)
      .join(',');

    if (!ids) return [];

    const response = await fetch(
      `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`,
      { next: { revalidate: 30 } }
    );

    if (!response.ok) return [];

    const data = await response.json();
    const results: TickerResponse[] = [];

    for (const symbol of symbols) {
      const config = SYMBOL_MAP[symbol];
      if (!config?.id) continue;

      const priceData = data[config.id];
      if (!priceData || !priceData.usd) continue;

      results.push({
        symbol,
        price: priceData.usd,
        change: 0,
        changePercent: priceData.usd_24h_change || 0,
        type: 'crypto',
        source: 'coingecko',
      });
    }

    return results;
  } catch (error) {
    console.error('CoinGecko error:', error);
    return [];
  }
}

async function fetchMetalsData(symbols: string[]): Promise<TickerResponse[]> {
  try {
    const results: TickerResponse[] = [];

    for (const symbol of symbols) {
      if (symbol === 'XAUUSD') {
        const response = await fetch('https://api.metals.live/v1/spot/gold', {
          next: { revalidate: 30 },
        });

        if (response.ok) {
          const data = await response.json();
          results.push({
            symbol: 'XAUUSD',
            price: data.price,
            change: 0,
            changePercent: 0,
            type: 'metal',
            source: 'metals-api',
          });
        }
      } else if (symbol === 'XAGUSD') {
        const response = await fetch('https://api.metals.live/v1/spot/silver', {
          next: { revalidate: 30 },
        });

        if (response.ok) {
          const data = await response.json();
          results.push({
            symbol: 'XAGUSD',
            price: data.price,
            change: 0,
            changePercent: 0,
            type: 'metal',
            source: 'metals-api',
          });
        }
      }
    }

    return results;
  } catch (error) {
    console.error('Metals API error:', error);
    return [];
  }
}

export async function POST(request: NextRequest) {
  try {
    const { symbols } = await request.json();

    if (!Array.isArray(symbols) || symbols.length === 0) {
      return NextResponse.json({ error: 'No symbols provided' }, { status: 400 });
    }

    const results: TickerResponse[] = [];

    // Group symbols by source
    const finnhubSymbols = symbols.filter(
      (s) => SYMBOL_MAP[s]?.source === 'finnhub'
    );
    const coingeckoSymbols = symbols.filter(
      (s) => SYMBOL_MAP[s]?.source === 'coingecko'
    );
    const metalsSymbols = symbols.filter(
      (s) => SYMBOL_MAP[s]?.source === 'metals-api'
    );

    // Fetch from CoinGecko and Metals API in parallel (they're fast)
    const [cgData, metalsData] = await Promise.all([
      fetchCoinGeckoData(coingeckoSymbols),
      fetchMetalsData(metalsSymbols),
    ]);

    results.push(...cgData, ...metalsData);

    // Fetch from Finnhub with delays between requests
    for (const symbol of finnhubSymbols) {
      const finnhubSymbol = SYMBOL_MAP[symbol]?.finnhubSymbol || symbol;
      const tickerData = await fetchFinnhubData(finnhubSymbol);
      if (tickerData) {
        results.push(tickerData);
      }
      await delay(REQUEST_DELAY);
    }

    return NextResponse.json(results);
  } catch (error) {
    console.error('Ticker API error:', error);
    return NextResponse.json({ error: 'Failed to fetch tickers' }, { status: 500 });
  }
}
