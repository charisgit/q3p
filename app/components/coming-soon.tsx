"use client";

import { useState, useEffect } from "react";

interface Ticker {
  symbol: string;
  open: number;
  high: number;
  low: number;
  close: number;
  change: number;
}

const fallbackTickers: Ticker[] = [
  { symbol: "BTC", open: 68500, high: 69200, low: 68300, close: 68950, change: 0.66 },
  { symbol: "ETH", open: 3800, high: 3950, low: 3750, close: 3920, change: 3.16 },
  { symbol: "ZCASH", open: 65.2, high: 67.8, low: 64.5, close: 67.1, change: 2.92 },
  { symbol: "HYPE", open: 45.3, high: 48.2, low: 44.8, close: 47.5, change: 4.85 },
];

export function ComingSoon() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [tickers, setTickers] = useState<Ticker[]>(fallbackTickers);
  const [blinkingIndices, setBlinkingIndices] = useState<Set<number>>(new Set());
  const [emailCopied, setEmailCopied] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth) * 100,
        y: (e.clientY / window.innerHeight) * 100,
      });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Simulate realistic price updates with blink effect
  useEffect(() => {
    const updatePrices = () => {
      setTickers((prevTickers) => {
        const newTickers = prevTickers.map((ticker) => {
          const volatility = ticker.symbol === "BTC" ? 0.002 : ticker.symbol === "ETH" ? 0.003 : 0.005;
          const randomChange = (Math.random() - 0.5) * ticker.close * volatility;
          const newClose = ticker.close + randomChange;
          const newHigh = Math.max(ticker.high, newClose);
          const newLow = Math.min(ticker.low, newClose);
          const newChange = ((newClose - ticker.open) / ticker.open) * 100;

          return {
            ...ticker,
            high: parseFloat(newHigh.toFixed(2)),
            low: parseFloat(newLow.toFixed(2)),
            close: parseFloat(newClose.toFixed(2)),
            change: parseFloat(newChange.toFixed(2)),
          };
        });
        return newTickers;
      });

      const allIndices = new Set<number>();
      for (let i = 0; i < fallbackTickers.length * 2; i++) {
        allIndices.add(i);
      }
      setBlinkingIndices(allIndices);
      setTimeout(() => setBlinkingIndices(new Set()), 600);
    };

    const interval = setInterval(updatePrices, 2000);
    return () => clearInterval(interval);
  }, []);

  const copiedCursor =
    'url("data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'18\' height=\'18\' viewBox=\'0 0 24 24\'><circle cx=\'12\' cy=\'12\' r=\'9\' fill=\'%2300ff85\'/><path d=\'M7.2 12.4l2.7 2.7 6.6-6.6\' stroke=\'%230b1f14\' stroke-width=\'2.2\' fill=\'none\' stroke-linecap=\'round\' stroke-linejoin=\'round\'/></svg>") 9 9, pointer';

  const handleEmailCopy = async () => {
    try {
      await navigator.clipboard.writeText("labs@quantmeric.live");
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 1400);
    } catch (err) {
      console.error("Clipboard copy failed", err);
    }
  };

  useEffect(() => {
    if (!emailCopied) return;
    const previousCursor = document.body.style.cursor;
    document.body.style.cursor = copiedCursor;
    const timeout = setTimeout(() => {
      document.body.style.cursor = previousCursor;
    }, 1400);
    return () => {
      clearTimeout(timeout);
      document.body.style.cursor = previousCursor;
    };
  }, [emailCopied, copiedCursor]);

  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-background">
      {/* Subtle gradient glow that follows mouse */}
      <div
        className="pointer-events-none absolute inset-0 opacity-30 transition-opacity duration-700"
        style={{
          background: `radial-gradient(circle at ${mousePosition.x}% ${mousePosition.y}%, rgba(255,255,255,0.08) 0%, transparent 50%)`,
        }}
      />

      {/* Grid pattern overlay */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
          `,
          backgroundSize: "60px 60px",
        }}
      />

      {/* Content container */}
      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 pb-20">
        {/* Main logo - Q3 */}
        <div className="relative mb-8">
          <h1
            className="select-none text-[clamp(8rem,35vw,28rem)] leading-none tracking-tighter text-foreground"
            style={{ fontFamily: "var(--font-mono)", fontWeight: 500 }}
          >
            Q3
          </h1>
          {/* Subtle glow behind logo */}
          <div
            className="absolute inset-0 -z-10 blur-3xl opacity-20"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(255,255,255,0.3) 0%, transparent 70%)",
            }}
          />
        </div>

        {/* Live ticker bar */}
        <div className="ticker-shell mb-10 w-full max-w-6xl overflow-hidden rounded-lg border border-foreground/10 bg-card/50 backdrop-blur-sm">
          <div className="ticker-track flex whitespace-nowrap">
            {[...tickers, ...tickers].map((ticker, idx) => {
              const previousClose = ticker.open;
              const currentPrice = ticker.close;
              const direction = currentPrice >= previousClose ? "↑" : "↓";
              const directionColor = currentPrice >= previousClose ? "text-accent" : "text-red-500";

              return (
                <div
                  key={idx}
                  className={`flex items-center gap-4 px-6 py-2 min-w-max border-r border-foreground/5 last:border-r-0 transition-opacity ${
                    blinkingIndices.has(idx) ? "animate-ticker-blink" : ""
                  }`}
                >
                  <div className="text-xs font-mono font-semibold text-foreground min-w-[40px]">
                    {ticker.symbol}
                  </div>
                  <div className="font-mono text-xs text-foreground">
                    ${currentPrice.toFixed(2)}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    (${previousClose.toFixed(2)})
                  </div>
                  <div className={`text-xs font-mono font-semibold ${directionColor}`}>
                    {direction}
                  </div>
                  <div
                    className={`text-xs font-mono font-semibold min-w-[50px] text-right ${
                      ticker.change >= 0 ? "text-accent" : "text-red-500"
                    }`}
                  >
                    {ticker.change >= 0 ? "+" : ""}{ticker.change.toFixed(2)}%
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col items-center gap-6">
          {/* Below-bar text */}
          <button
            type="button"
            onClick={handleEmailCopy}
            aria-label="Copy email address"
            className={`text-[12px] lowercase tracking-[0.28em] text-foreground/60 transition-colors ${
              emailCopied ? "text-emerald-400" : ""
            }`}
            style={{
              fontFamily: "var(--font-sharp)",
              cursor: emailCopied ? copiedCursor : "pointer",
            }}
          >
            labs@quantmeric.live
          </button>

          {/* Coming soon text */}
          <div className="flex flex-col items-center gap-4">
            <p
              className="text-sm uppercase tracking-[0.45em] text-muted-foreground"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              COMING SOON
            </p>

            {/* Animated line */}
            <div className="mt-2 h-px w-24 overflow-hidden bg-muted">
              <div className="h-full w-full animate-pulse bg-foreground/50" />
            </div>
          </div>

          {/* Footer */}
          <footer className="flex justify-center">
            <p
              className="text-xs text-muted-foreground/60 tracking-widest uppercase"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              © 2026
            </p>
          </footer>
        </div>
      </div>

      {/* Corner accents */}
      <div className="absolute top-6 left-6 h-12 w-px bg-foreground/10" />
      <div className="absolute top-6 left-6 h-px w-12 bg-foreground/10" />
      <div className="absolute bottom-6 right-6 h-12 w-px bg-foreground/10" />
      <div className="absolute bottom-6 right-6 h-px w-12 bg-foreground/10" />
    </main>
  );
}
