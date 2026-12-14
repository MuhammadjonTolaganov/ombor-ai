# OmborHisob

Inventory and supply chain dashboard for a construction materials and household goods store (wholesale + retail). "Ombor" means warehouse in Uzbek.

Live: https://ombor-hisob.vercel.app

![Hero](docs/hero.jpg)

## Why I made this

Most building material shops in Uzbekistan still keep stock in notebooks or Excel, take wholesale orders through Telegram, and reprice everything by hand when the dollar rate moves. I wanted to show how one system could handle all of that:

- stock in / out (kirim / chiqim) with a live warehouse value
- prices that follow the USD/UZS rate and margin settings
- Telegram bot orders going straight into the order queue
- warnings before an item runs out, with a suggested reorder amount
- invoices (hisob-faktura) with 12% VAT (QQS)

## Features

- **3 languages**: O'zbekcha, Русский, English. Switch in the top bar; the choice is saved in the browser. Product names, bot messages and invoices change too
- **Inventory table**: search by SKU or name, filter by category or low stock, + / − buttons update stock right away
- **Pricing**: sliders for exchange rate, wholesale margin and retail markup. Only the imported part of each item's cost follows the dollar, so cement barely moves but LED lights and sanitaryware do
- **Charts**: monthly inflow vs outflow (area or bars), category turnover, fast and slow movers
- **Telegram bot demo**: add items to a cart in the bot, or press "Simulate Incoming Telegram Order" to get a random buyer order. The order reserves stock and goes from received → reserved → invoice ready → dispatched
- **Low stock alerts**: days left = stock / average daily sales over the last 14 days. Reorder amount = daily sales × (supplier lead time + 6 safety days) − stock. One click drafts a purchase order, and receiving it adds the stock back
- **Invoice**: itemised hisob-faktura with VAT, print or save as PDF
- **Backend section**: the planned FastAPI + PostgreSQL + Telegram webhook setup, database schema and API endpoints

![Telegram order flow](docs/telegram.jpg)

![Invoice](docs/invoice.jpg)

## Tech

- React 18 + Vite
- Tailwind CSS
- Framer Motion for animations
- Lucide icons
- Charts are plain SVG, the hero background is a canvas animation

Everything runs in the browser with sample data. The backend part is a design (schema + endpoints), not deployed yet.

## Project structure

```
src/
  components/   UI sections (hero, inventory, telegram, alerts, invoice, ...)
  data/         products, buyers, sample orders, constants
  i18n/         translations (uz, ru, en) and the language context
  utils/        formatting and inventory math (velocity, days left, reorder qty)
  App.jsx       app state: stock, orders, purchase orders, pricing
```

## Run locally

```bash
npm install
npm run dev
```

## Next steps

- real FastAPI backend with PostgreSQL
- connect an actual Telegram bot (aiogram)
- real QR code on invoices
- login and roles (manager / cashier)
