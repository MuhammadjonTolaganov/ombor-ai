# OmborAI — Autonomous Inventory Intelligence

Enterprise B2B inventory, supply-chain ERP and AI analytics dashboard for construction materials and household goods wholesale/retail in Uzbekistan.

**Live demo:** https://ombor-ai.vercel.app

## What works in the browser

- **Live telemetry hero** with an animated canvas wave mesh and animated KPI counters (stock valuation, active SKUs, Telegram orders, stockout prevention).
- **Inventory ledger** with SKU search, category filters, low-stock filter, and `+ Kirim` / `− Chiqim` buttons that update stock, warehouse value, ledger and AI forecasts instantly.
- **Dynamic pricing engine**: USD/UZS rate, wholesale margin and retail markup sliders reprice all 16 SKUs, with per-cell diff indicators. Only the import share of each item's cost follows the exchange rate.
- **Analytics**: interactive SVG inflow vs. outflow chart (area/bars, hover tooltips, December updates live) and a category turnover bento.
- **Telegram B2B bot simulator**: build a cart in the bot UI or simulate an incoming buyer order; the webhook packet animates into the ERP queue, stock is deducted, and the order moves through reserved → invoice ready → dispatched.
- **AI low-stock sentinel**: days-to-stockout from rolling 14-day velocity, reorder quantity = velocity × (lead time + 6 safety days) − on hand, one-click auto-drafted supplier PO, and PO receipt posts a Kirim.
- **Hisob-faktura**: itemised invoice with QQS 12%, verification code and print / save-as-PDF.
- **Backend architecture**: animated FastAPI + PostgreSQL + Telegram webhook + forecast worker pipeline, SQL schema, forecasting service, and API endpoints that return JSON built from the live page state.

## Stack

React 18 · Vite · Tailwind CSS · Framer Motion · Lucide icons. The entire app lives in `src/App.jsx`.

## Run locally

```bash
npm install
npm run dev
```

## Deploy

Import the repository on [vercel.com/new](https://vercel.com/new). Vercel detects Vite automatically (build: `npm run build`, output: `dist`).
