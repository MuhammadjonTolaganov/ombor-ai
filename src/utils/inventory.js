import { BASE_RATE, SAFETY_DAYS } from '../data/constants';
import { ceilTo } from './format';

export const costAt = (p, rate) => p.baseCost * (1 + p.importShare * (rate / BASE_RATE - 1));

export const pricesFor = (p, pricing) => {
  const cost = costAt(p, pricing.rate);
  return { cost, wholesale: cost * (1 + pricing.wholesale / 100), retail: cost * (1 + pricing.retail / 100) };
};

export const velocityOf = (p) => (p.baseVelocity * 13 + p.outToday) / 14;

export const daysLeftOf = (p) => p.stock / Math.max(velocityOf(p), 0.0001);

export const reorderQtyOf = (p) => {
  const target = velocityOf(p) * (p.leadTime + SAFETY_DAYS);
  return ceilTo(Math.max(target - p.stock, p.step), p.step);
};

export const healthOf = (p) => {
  const d = daysLeftOf(p);
  if (d < 5 || p.stock === 0) return 'critical';
  if (d < 10 || p.stock <= p.minStock) return 'warning';
  return 'healthy';
};

export const HEALTH = {
  critical: { label: 'Critical', dot: 'bg-rose-500', text: 'text-rose-300', ring: 'border-rose-500/30 bg-rose-500/10', bar: '#F43F5E' },
  warning: { label: 'Low', dot: 'bg-amber-400', text: 'text-amber-300', ring: 'border-amber-400/30 bg-amber-400/10', bar: '#F59E0B' },
  healthy: { label: 'Healthy', dot: 'bg-emerald-400', text: 'text-emerald-300', ring: 'border-emerald-400/30 bg-emerald-400/10', bar: '#10B981' },
};

export const productNames = (p) => ({ en: p.name, uz: p.uz, ru: p.ru });
