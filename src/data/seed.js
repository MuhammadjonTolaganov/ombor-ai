import { BUYERS } from './buyers';
import { BASE_RATE, DEFAULT_PRICING, VAT_RATE } from './constants';
import { SEED_PRODUCTS } from './products';
import { pricesFor } from '../utils/inventory';

export function seedOrders() {
  const mk = (id, buyer, lines, status, time) => {
    const ls = lines.map(([pid, qty]) => {
      const p = SEED_PRODUCTS.find((x) => x.id === pid);
      return { sku: p.sku, name: p.name, uz: p.uz, unit: p.unit, qty, price: pricesFor(p, DEFAULT_PRICING).wholesale };
    });
    const subtotal = ls.reduce((s, l) => s + l.qty * l.price, 0);
    return { id, buyer, lines: ls, subtotal, vat: subtotal * VAT_RATE, total: subtotal * (1 + VAT_RATE), status, time, rate: BASE_RATE };
  };
  return [
    mk('TG-1042', BUYERS[3], [[13, 6], [15, 24]], 'invoice_ready', '11:48'),
    mk('TG-1041', BUYERS[0], [[1, 80], [2, 2]], 'dispatched', '10:21'),
    mk('TG-1040', BUYERS[4], [[6, 64], [8, 150]], 'dispatched', '09:37'),
  ];
}

export function seedLedger() {
  return [
    { id: 'l3', name: 'Portland Cement M-500 (50 kg)', qty: -80, source: 'Telegram #TG-1041', time: '10:21' },
    { id: 'l2', name: 'Ceramic Floor Tiles 60×60 (Grade 1)', qty: -64, source: 'Telegram #TG-1040', time: '09:37' },
    { id: 'l1', name: 'VVGng Power Cable 3×2.5 mm²', qty: 1000, source: 'PO-2026-0318 receipt', time: '08:55' },
    { id: 'l0', name: 'Rebar Steel A500C Ø12 mm', qty: 12, source: 'PO-2026-0316 receipt', time: '08:10' },
  ];
}
