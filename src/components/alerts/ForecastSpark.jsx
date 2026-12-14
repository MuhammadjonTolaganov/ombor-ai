import { motion } from 'framer-motion';
import { velocityOf } from '../../utils/inventory';

export function ForecastSpark({ p }) {
  const v = velocityOf(p);
  const days = 14;
  const pts = Array.from({ length: days + 1 }, (_, d) => Math.max(0, p.stock - v * d));
  const max = Math.max(p.stock, p.minStock, 1);
  const W = 120;
  const H = 34;
  const path = pts.map((s, i) => `${i === 0 ? 'M' : 'L'} ${(i / days) * W} ${H - (s / max) * (H - 2) - 1}`).join(' ');
  const minY = H - (p.minStock / max) * (H - 2) - 1;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-9 w-[120px]">
      <line x1="0" x2={W} y1={minY} y2={minY} stroke="rgba(245,158,11,0.4)" strokeDasharray="2 3" />
      <motion.path d={path} fill="none" stroke="#F43F5E" strokeWidth="1.6" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1 }} />
    </svg>
  );
}
