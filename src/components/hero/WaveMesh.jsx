import { useEffect, useRef } from 'react';

export function WaveMesh() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0;
    let h = 0;
    let raf = 0;
    let t = 0;
    let visible = true;
    const COLS = 120;
    const ROWS = 28;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (let r = 0; r < ROWS; r++) {
        const depth = r / (ROWS - 1);
        const persp = 0.3 + depth * 0.7;
        const baseY = h * 0.34 + depth * h * 0.58;
        for (let c = 0; c < COLS; c++) {
          const u = c / (COLS - 1);
          const x = w / 2 + (u - 0.5) * w * 1.6 * persp;
          const y = baseY
            + Math.sin(u * 7 + t * 0.9 + r * 0.33) * 26 * persp
            + Math.cos(u * 13 - t * 0.55 + r * 0.21) * 11 * persp;
          const R = Math.round(6 + 118 * u);
          const G = Math.round(182 - 124 * u);
          const B = Math.round(212 + 25 * u);
          const a = (0.08 + depth * 0.62) * (0.35 + 0.65 * Math.sin(u * Math.PI));
          ctx.fillStyle = `rgba(${R},${G},${B},${a.toFixed(3)})`;
          const s = 0.7 + depth * 1.5;
          ctx.fillRect(x, y, s, s);
        }
      }
      t += 0.016;
      if (!reduce && visible) raf = requestAnimationFrame(draw);
    };

    resize();
    draw();
    const io = new IntersectionObserver(([e]) => {
      const was = visible;
      visible = e.isIntersecting;
      if (visible && !was && !reduce) raf = requestAnimationFrame(draw);
    });
    io.observe(canvas);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, []);
  return <canvas ref={ref} className="absolute inset-0 h-full w-full" aria-hidden="true" />;
}
