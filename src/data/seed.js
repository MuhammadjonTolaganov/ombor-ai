import { BUYERS } from './buyers';
import { BASE_RATE, DEFAULT_PRICING, VAT_RATE } from './constants';
import { SEED_PRODUCTS } from './products';
import { pricesFor, productNames } from '../utils/inventory';

export function seedOrders() {
  const mk = (id, buyer, lines, status, time) => {
    const ls = lines.map(([pid, qty]) => {
      const p = SEED_PRODUCTS.find((x) => x.id === pid);
      return { sku: p.sku, names: productNames(p), unit: p.unit, qty, price: pricesFor(p, DEFAULT_PRICING).wholesale };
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
  const names = (id) => productNames(SEED_PRODUCTS.find((p) => p.id === id));
  return [
    { id: 'l3', names: names(1), qty: -80, source: { key: 'src.telegram', vars: { id: 'TG-1041' } }, time: '10:21' },
    { id: 'l2', names: names(6), qty: -64, source: { key: 'src.telegram', vars: { id: 'TG-1040' } }, time: '09:37' },
    { id: 'l1', names: names(9), qty: 1000, source: { key: 'src.po', vars: { id: 'PO-2026-0318' } }, time: '08:55' },
    { id: 'l0', names: names(2), qty: 12, source: { key: 'src.po', vars: { id: 'PO-2026-0316' } }, time: '08:10' },
  ];
}
