export const fmt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

const COMPACT = {
  uz: ['mlrd', 'mln', 'ming'],
  ru: ['млрд', 'млн', 'тыс'],
  en: ['bn', 'mln', 'k'],
};

export const fmtCompact = (n, lang = 'en') => {
  const [bn, mn, k] = COMPACT[lang] || COMPACT.en;
  const a = Math.abs(n);
  if (a >= 1e9) return `${(n / 1e9).toFixed(2)} ${bn}`;
  if (a >= 1e6) return `${(n / 1e6).toFixed(1)} ${mn}`;
  if (a >= 1e3) return `${(n / 1e3).toFixed(1)} ${k}`;
  return fmt(n);
};

export const fmtQty = (n) => (Number.isInteger(n) ? fmt(n) : n.toFixed(1));

export const timeNow = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

export const dateStr = (d = new Date()) => d.toLocaleDateString('ru-RU');

export const rand = (a, b) => a + Math.random() * (b - a);

export const randInt = (a, b) => Math.floor(rand(a, b + 1));

export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

export const roundTo = (n, step) => Math.max(step, Math.round(n / step) * step);

export const ceilTo = (n, step) => Math.ceil(n / step) * step;

export const hashStr = (s) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
};

export const smoothPath = (pts) => {
  if (pts.length < 2) return '';
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2[0]} ${p2[1]}`;
  }
  return d;
};
