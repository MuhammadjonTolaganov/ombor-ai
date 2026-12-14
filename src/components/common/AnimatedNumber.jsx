import { useEffect, useRef } from 'react';
import { animate } from 'framer-motion';
import { fmt } from '../../utils/format';
import { EASE } from '../../utils/ui';

export function AnimatedNumber({ value, format = fmt, duration = 1.1 }) {
  const ref = useRef(null);
  const prev = useRef(0);
  useEffect(() => {
    const controls = animate(prev.current, value, {
      duration,
      ease: EASE,
      onUpdate(v) {
        prev.current = v;
        if (ref.current) ref.current.textContent = format(v);
      },
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return <span ref={ref} className="tabular">{format(0)}</span>;
}
