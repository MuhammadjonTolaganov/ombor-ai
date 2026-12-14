import { motion } from 'framer-motion';
import { fadeUp } from '../../utils/ui';

export function SectionHeader({ eyebrow, title, desc, icon: Icon }) {
  return (
    <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-80px' }} className="mb-10 max-w-3xl">
      <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/[0.06] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-300">
        {Icon && <Icon size={12} />} {eyebrow}
      </div>
      <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">{title}</h2>
      {desc && <p className="mt-3 text-[15px] leading-relaxed text-slate-400">{desc}</p>}
    </motion.div>
  );
}
