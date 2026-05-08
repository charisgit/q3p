# Q3 Trading Platform

A modern, minimal financial trading dashboard built with Next.js 14, featuring real-time market data from Binance and Metals API.

## Features

- **Live Price Updates**: Real-time WebSocket streaming from Binance for BTC and ETH
- **Precious Metals**: Gold (XAUUSD) prices from Metals API
- **Dark Minimal Design**: Clean, professional interface for traders
- **Color-Coded Changes**: Green for gains, red for losses
- **Responsive Layout**: Works on desktop, tablet, and mobile
- **Production-Ready**: TypeScript, ESLint, and best practices

## Tech Stack

- **Framework**: Next.js 14.2.6 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **Real-Time**: Binance WebSocket API
- **HTTP Client**: Axios
- **Package Manager**: Yarn

## Project Structure

```
q3/
├── app/
│   ├── api/
│   │   └── market/
│   │       └── route.ts          # Market data aggregation endpoint
│   ├── components/
│   │   └── TickerBar.tsx         # Real-time ticker component
│   ├── layout.tsx                # Root layout with dark theme
│   ├── page.tsx                  # Demo trading dashboard
│   └── globals.css               # Global Tailwind styles
├── public/                        # Static assets
├── next.config.ts                # Next.js configuration
├── tailwind.config.js            # Tailwind CSS config (inline in globals.css)
├── tsconfig.json                 # TypeScript configuration
├── package.json                  # Dependencies
└── README.md                      # This file
```

## Getting Started

### Prerequisites

- Node.js 18+ (recommend 20+)
- Yarn package manager

### Installation

1. Navigate to project directory:
```bash
cd ~/projects/q3
```

2. Install dependencies (already done):
```bash
yarn install
```

3. No environment variables required for MVP (using public APIs)

### Development

Start the development server:

```bash
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the trading dashboard.

The application will:
- Display the Q3 minimalist branding
- Connect to Binance WebSocket for live BTC and ETH prices
- Poll Metals API for XAUUSD prices every 30 seconds
- Show real-time price changes with 24h change and percentage

## API Routes

### GET `/api/market`

Returns aggregated market data for all tracked assets.

**Response:**
```json
{
  "timestamp": "2025-05-08T15:36:00.000Z",
  "data": {
    "BTC": {
      "symbol": "BTC",
      "price": 45000.00,
      "change24h": 1200.50,
      "changePercent": 2.75
    },
    "ETH": {
      "symbol": "ETH",
      "price": 2500.00,
      "change24h": 75.25,
      "changePercent": 3.10
    },
    "XAUUSD": {
      "symbol": "XAUUSD",
      "price": 2050.25,
      "change24h": 15.50,
      "changePercent": 0.76
    }
  }
}
```

## Components

### TickerBar Component (`app/components/TickerBar.tsx`)

Client-side component that:
- Fetches initial market data from `/api/market`
- Establishes WebSocket connection to Binance
- Updates prices in real-time
- Polls Metals API every 30 seconds
- Displays color-coded price changes

**Props**: None (fetches its own data)

**Features**:
- Green highlighting for price increases
- Red highlighting for price decreases
- Displays 24h change in USD and percentage
- Responsive horizontal scrolling
- Error handling and fallbacks

## Styling

The project uses Tailwind CSS v4 with a dark minimalist theme:

- **Background**: Pure black (#000000)
- **Text**: White (#ffffff)
- **Success (Green)**: #10b981 (gains)
- **Danger (Red)**: #ef4444 (losses)
- **Borders**: Dark gray (#1f2937)
- **Secondary Text**: Light gray (#6b7280)

## Data Sources

### Binance WebSocket
- **Stream**: `wss://stream.binance.com:9443/ws/!ticker@arr`
- **Symbols**: BTCUSDT, ETHUSDT
- **Update Frequency**: Real-time (every price change)

### Metals API
- **Endpoint**: `https://api.metals.live/v1/spot/gold?currency=USD`
- **Symbol**: XAUUSD (Gold in USD)
- **Update Frequency**: Polled every 30 seconds

## Performance Optimizations

- Client-side component rendering
- Efficient state updates
- WebSocket for low-latency crypto data
- API response caching
- Minimal re-renders with React hooks

## Deployment

### Build for Production

```bash
yarn build
```

### Start Production Server

```bash
yarn start
```

### Deploy to Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

## Future Enhancements

- [ ] Additional asset pairs (forex, stocks)
- [ ] User portfolio tracking
- [ ] Price alerts
- [ ] Historical charts
- [ ] Trading simulator
- [ ] User authentication
- [ ] Trade history
- [ ] Multiple timeframe analysis

## Troubleshooting

### WebSocket Connection Issues
- Check firewall/network settings
- Verify Binance API status at https://status.binance.com
- Check browser console for connection errors

### Metals API Not Updating
- Verify internet connection
- Check API status at https://metals.live/
- API calls are polled every 30 seconds

### Port Already in Use
```bash
# Kill process on port 3000 (macOS/Linux)
lsof -i :3000 | awk 'NR!=1 {print $2}' | xargs kill -9

# Or use a different port
yarn dev -p 3001
```

## License

MIT - Feel free to use this as a starting point for your trading platform.

## Support

For issues or questions, refer to:
- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Binance API Documentation](https://binance-docs.github.io/apidocs/)
- [Metals API Documentation](https://metals.live/api)
