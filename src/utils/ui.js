export const CARD = 'bg-white/[0.03] backdrop-blur-2xl border border-white/10 rounded-2xl';

export const CARD_HOVER = 'transition-all duration-300 hover:border-cyan-400/30 hover:shadow-[0_0_48px_-16px_rgba(6,182,212,0.45)]';

export const EASE = [0.16, 1, 0.3, 1];

export const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.7, delay: i * 0.08, ease: EASE } }),
};
