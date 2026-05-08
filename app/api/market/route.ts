import { NextRequest, NextResponse } from 'next/server';

// Store for in-memory market data cache
let marketCache: Record<string, any> = {
  BTC: { symbol: 'BTC', price: 0, change24h: 0, changePercent: 0 },
  ETH: { symbol: 'ETH', price: 0, change24h: 0, changePercent: 0 },
  XAUUSD: { symbol: 'XAUUSD', price: 0, change24h: 0, changePercent: 0 },
};

export async function GET(request: NextRequest) {
  try {
    // Fetch from Binance API for crypto prices
    const binanceResponse = await Promise.all([
      fetch('https://api.binance.com/api/v3/ticker/24hr?symbol=BTCUSDT'),
      fetch('https://api.binance.com/api/v3/ticker/24hr?symbol=ETHUSDT'),
    ]);

    const [btcData, ethData] = await Promise.all(
      binanceResponse.map((res) => res.json())
    );

    // Update market cache with Binance data
    if (btcData.lastPrice) {
      marketCache.BTC = {
        symbol: 'BTC',
        price: parseFloat(btcData.lastPrice),
        change24h: parseFloat(btcData.priceChange),
        changePercent: parseFloat(btcData.priceChangePercent),
      };
    }

    if (ethData.lastPrice) {
      marketCache.ETH = {
        symbol: 'ETH',
        price: parseFloat(ethData.lastPrice),
        change24h: parseFloat(ethData.priceChange),
        changePercent: parseFloat(ethData.priceChangePercent),
      };
    }

    // Fetch from Metals API for gold prices
    const metalsApiKey = process.env.METALS_API_KEY || 'metalspriceapikey';
    try {
      const metalsResponse = await fetch(
        `https://api.metals.live/v1/spot/gold?currency=USD`
      );
      const metalsData = await metalsResponse.json();

      if (metalsData?.gold) {
        // For demo: assuming we track price changes locally
        const currentPrice = metalsData.gold;
        const previousPrice = marketCache.XAUUSD.price || currentPrice;
        const change = currentPrice - previousPrice;
        const changePercent =
          previousPrice > 0 ? (change / previousPrice) * 100 : 0;

        marketCache.XAUUSD = {
          symbol: 'XAUUSD',
          price: currentPrice,
          change24h: change,
          changePercent: changePercent,
        };
      }
    } catch (e) {
      // Fallback for metals API
      console.error('Metals API error:', e);
    }

    return NextResponse.json({
      timestamp: new Date().toISOString(),
      data: marketCache,
    });
  } catch (error) {
    console.error('Market API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch market data', data: marketCache },
      { status: 200 }
    );
  }
}
