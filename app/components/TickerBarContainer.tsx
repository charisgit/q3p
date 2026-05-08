'use client';

/**
 * LOGIC LAYER - State Management & API Integration
 * This file handles:
 * - State management (React hooks)
 * - API calls and data fetching
 * - localStorage persistence
 * - Modal state transitions
 * 
 * It imports TickerBarUI (design layer) and passes data/handlers down.
 * Changes to API, state logic, or business rules ONLY happen here.
 * Design changes ONLY happen in TickerBarUI.
 */

import { useEffect, useState, useRef } from 'react';
import TickerBarUI from './TickerBarUI';

interface Ticker {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  type: string;
  source: string;
}

interface TickerUIData {
  symbol: string;
  price: number;
  previousPrice: number;
  changePercent: number;
}

const DEFAULT_SYMBOLS = ['BTC', 'ETH', 'XAUUSD', 'CL', 'NG', 'AAPL', 'SUI'];
const AVAILABLE_SYMBOLS = [
  'BTC',
  'ETH',
  'SOL',
  'SUI',
  'ZEC',
  'DOGE',
  'XAUUSD',
  'XAGUSD',
  'CL',
  'NG',
  'SI',
  'AAPL',
  'MSFT',
  'NVDA',
  'TSLA',
  'GOOGL',
];

export default function TickerBar() {
  // ===== STATE =====
  const [tickers, setTickers] = useState<Ticker[]>([]);
  const [displaySymbols, setDisplaySymbols] = useState<string[]>(
    DEFAULT_SYMBOLS
  );
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const hasDataRef = useRef(false);

  // ===== EFFECTS =====

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('q3-tickers');
    if (saved) {
      try {
        setDisplaySymbols(JSON.parse(saved));
      } catch {
        setDisplaySymbols(DEFAULT_SYMBOLS);
      }
    }
  }, []);

  // Fetch ticker data
  const fetchTickers = async () => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);

      const response = await fetch('/api/tickers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symbols: displaySymbols }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const data: Ticker[] = await response.json();
        if (data.length > 0) {
          setTickers(data);
          hasDataRef.current = true;
        } else if (!hasDataRef.current) {
          setTickers([]);
        }
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        console.warn('Ticker fetch timeout - partial data may be available');
      } else {
        console.error('Failed to fetch tickers:', error);
      }
    } finally {
      if (!hasDataRef.current) setLoading(false);
    }
  };

  // Initial fetch and polling setup
  useEffect(() => {
    fetchTickers();
    pollIntervalRef.current = setInterval(fetchTickers, 30000);

    return () => {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
    };
  }, [displaySymbols]);

  // ===== BUSINESS LOGIC =====

  const updateSymbols = (newSymbols: string[]) => {
    if (newSymbols.length > 0 && newSymbols.length <= 7) {
      setDisplaySymbols(newSymbols);
      localStorage.setItem('q3-tickers', JSON.stringify(newSymbols));
    }
  };

  const toggleSymbol = (symbol: string) => {
    if (displaySymbols.includes(symbol)) {
      updateSymbols(displaySymbols.filter((s) => s !== symbol));
    } else if (displaySymbols.length < 7) {
      updateSymbols([...displaySymbols, symbol]);
    }
  };

  // ===== HANDLERS =====

  const handleHingeLeftClick = () => {
    setShowModal(true);
  };

  const handleHingeRightClick = () => {
    setShowModal(true);
  };

  const handleModalOverlayClick = (e: React.MouseEvent) => {
    // Only close if clicking directly on overlay, not on modal content
    if (e.target === e.currentTarget) {
      setShowModal(false);
    }
  };

  const handleSymbolToggle = (symbol: string) => {
    toggleSymbol(symbol);
  };

  const handleModalClose = () => {
    setShowModal(false);
  };

  const handleModalDone = () => {
    setShowModal(false);
  };

  // ===== RENDER =====

  const uiTickers: TickerUIData[] = tickers.map((ticker) => ({
    symbol: ticker.symbol,
    price: ticker.price,
    previousPrice: ticker.price - ticker.change,
    changePercent: ticker.changePercent,
  }));

  return (
    <TickerBarUI
      tickers={uiTickers}
      loading={loading}
      onHingeLeftClick={handleHingeLeftClick}
      onHingeRightClick={handleHingeRightClick}
      showModal={showModal}
      selectedSymbols={displaySymbols}
      allAvailableSymbols={AVAILABLE_SYMBOLS}
      onModalOverlayClick={handleModalOverlayClick}
      onSymbolToggle={handleSymbolToggle}
      onModalClose={handleModalClose}
      onModalDone={handleModalDone}
    />
  );
}
