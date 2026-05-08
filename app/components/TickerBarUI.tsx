'use client';

/**
 * DESIGN LAYER - Pure UI Components
 * This file contains ONLY visual elements and UI structure.
 * NO state management, NO API calls, NO business logic.
 * 
 * Props are passed down explicitly. All behavior is controlled externally.
 */

import React from 'react';

interface TickerData {
  symbol: string;
  price: number;
  previousPrice: number;
  changePercent: number;
}

interface TickerBarUIProps {
  // Ticker display data
  tickers: TickerData[];
  loading: boolean;

  // Hinge button handlers
  onHingeLeftClick: () => void;
  onHingeRightClick: () => void;

  // Modal state
  showModal: boolean;
  selectedSymbols: string[];
  allAvailableSymbols: string[];

  // Modal handlers
  onModalOverlayClick: (e: React.MouseEvent) => void;
  onSymbolToggle: (symbol: string) => void;
  onModalClose: () => void;
  onModalDone: () => void;
}

export default function TickerBarUI({
  tickers,
  loading,
  onHingeLeftClick,
  onHingeRightClick,
  showModal,
  selectedSymbols,
  allAvailableSymbols,
  onModalOverlayClick,
  onSymbolToggle,
  onModalClose,
  onModalDone,
}: TickerBarUIProps) {
  return (
    <>
      {/* ===== TICKER BAR CONTAINER (v0 STYLE) ===== */}
      <div className="w-full">
        <div className="mx-auto max-w-5xl px-6">
          <div className="group relative rounded-xl border-t border-b border-foreground/15 bg-card/60 backdrop-blur-md">
            {/* Hinges removed for v0 view */}

            {/* Ticker Items */}
            <div className="ticker-v0 overflow-hidden">
              <div className="ticker-track flex items-center gap-8 px-16 py-3.5">
                {tickers.length === 0 ? (
                  <div className="ticker-empty w-full text-center text-foreground/45 text-[10px] uppercase tracking-[0.3em] animate-pulse">
                    {loading ? 'Loading prices...' : 'No data'}
                  </div>
                ) : (
                  tickers.map((ticker) => (
                    <div
                      key={ticker.symbol}
                      className="flex items-center gap-2 text-[11px] uppercase tracking-[0.25em] text-foreground/70"
                    >
                      <span className="font-semibold text-foreground/90">
                        {ticker.symbol}
                      </span>
                      <span className="text-foreground/80">
                        {ticker.price.toLocaleString('en-US', {
                          minimumFractionDigits:
                            ticker.price > 100 ? 0 : ticker.price > 1 ? 2 : 4,
                          maximumFractionDigits:
                            ticker.price > 100 ? 0 : ticker.price > 1 ? 2 : 4,
                        })}
                      </span>
                      <span className="text-foreground/35">
                        ({ticker.previousPrice.toLocaleString('en-US', {
                          minimumFractionDigits:
                            ticker.previousPrice > 100
                              ? 0
                              : ticker.previousPrice > 1
                              ? 2
                              : 4,
                          maximumFractionDigits:
                            ticker.previousPrice > 100
                              ? 0
                              : ticker.previousPrice > 1
                              ? 2
                              : 4,
                        })})
                      </span>
                      <span
                        className={`text-[11px] font-medium ${
                          ticker.changePercent >= 0
                            ? 'text-emerald-400'
                            : 'text-red-400'
                        }`}
                      >
                        {ticker.changePercent >= 0 ? '▲' : '▼'}
                        {Math.abs(ticker.changePercent).toFixed(2)}%
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===== MODAL PORTAL (kept, but not shown in v0 view) ===== */}
      {showModal && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-md z-[100] flex items-center justify-center p-4"
          onClick={onModalOverlayClick}
        >
          <div
            className="bg-background border-2 border-foreground/30 rounded-xl p-8 max-w-lg w-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-foreground">
                Configure Tickers
              </h2>
              <p className="text-sm text-foreground/60 mt-2">
                Select up to 7 symbols ({selectedSymbols.length}/7)
              </p>
            </div>

            {/* Symbol Grid */}
            <div className="grid grid-cols-3 gap-3 mb-8 max-h-96 overflow-y-auto pr-2">
              {allAvailableSymbols.map((symbol) => (
                <button
                  key={symbol}
                  onClick={() => onSymbolToggle(symbol)}
                  className={`py-3 px-4 rounded-lg text-sm font-semibold transition-all duration-200 border-2 ${
                    selectedSymbols.includes(symbol)
                      ? 'bg-foreground/20 border-foreground/60 text-foreground scale-105'
                      : 'bg-foreground/5 border-foreground/10 text-foreground/70 hover:bg-foreground/10 hover:border-foreground/20'
                  }`}
                >
                  {symbol}
                </button>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <button
                onClick={onModalClose}
                className="flex-1 px-6 py-3 rounded-lg bg-foreground/10 text-foreground border border-foreground/20 hover:bg-foreground/15 transition-colors text-sm font-semibold"
              >
                Close
              </button>
              <button
                onClick={onModalDone}
                className="flex-1 px-6 py-3 rounded-lg bg-foreground/30 text-foreground border border-foreground/40 hover:bg-foreground/40 transition-colors text-sm font-semibold"
              >
                Done
              </button>
            </div>

            {/* Info Text */}
            <p className="text-xs text-foreground/40 mt-4 text-center">
              Click outside this box to close
            </p>
          </div>
        </div>
      )}

      {/* ===== ANIMATIONS ===== */}
      <style>{`
        .ticker-v0 {
          mask-image: linear-gradient(
            to right,
            transparent 0%,
            black 10%,
            black 90%,
            transparent 100%
          );
          -webkit-mask-image: linear-gradient(
            to right,
            transparent 0%,
            black 10%,
            black 90%,
            transparent 100%
          );
        }

        .ticker-track {
          animation: ticker-scroll 45s linear infinite;
          will-change: transform;
        }

        .ticker-track:has(.ticker-empty) {
          animation: none;
        }

        @keyframes ticker-scroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(calc(-50% - 1rem));
          }
        }
      `}</style>
    </>
  );
}
