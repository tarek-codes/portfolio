import {useEffect, useRef} from 'react';

/**
 * Terminal theme: a rain of 0s and 1s behind the page. Every digit is the same size and sits on a fixed grid. Each column
 * is a bright head with a trail behind it that fades smoothly; the digits fall as they are and never change in place.
 * Columns differ only in speed and brightness, which gives some depth. It sits behind the content, fades under the text
 * (see .binary-rain in vibes.css), never takes clicks, pauses when the tab is hidden, and is not drawn for reduced motion.
 */
type Col = {x: number; y: number; speed: number; len: number; glyphs: string[]; row: number; alpha: number};

const SIZE = 16; // one size for every digit
const STEP = 24; // columns sit on a fixed grid
const bit = () => (Math.random() < 0.5 ? '0' : '1');

export default function BinaryRain({mode}: {mode: 'light' | 'dark'}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const dark = mode === 'dark';
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#4ade80';
    const headColor = dark ? '#e9fff0' : accent;
    let W = 0, H = 0, raf = 0, last = 0, cols: Col[] = [];

    const spawn = (c: Col, first: boolean) => {
      c.len = 10 + Math.floor(Math.random() * 16);
      c.speed = 36 + Math.random() * 70; // pixels a second
      c.alpha = 0.4 + Math.random() * 0.6;
      c.y = first ? Math.random() * H : -Math.random() * H * 0.6;
      c.row = Math.floor(c.y / SIZE);
      c.glyphs = Array.from({length: c.len}, bit);
    };
    const fit = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = `${SIZE}px 'JetBrains Mono Variable', monospace`;
      ctx.textBaseline = 'top';
      cols = Array.from({length: Math.ceil(W / STEP)}, (_, i) => {
        const c: Col = {x: i * STEP, y: 0, speed: 0, len: 0, glyphs: [], row: 0, alpha: 1};
        spawn(c, true);
        return c;
      });
    };
    fit();

    const draw = (t: number) => {
      raf = requestAnimationFrame(draw);
      if (document.hidden) { last = t; return; }
      if (t - last < 40) return; // about 25 frames a second
      const dt = Math.min(0.1, (t - last) / 1000 || 0.04);
      last = t;
      ctx.clearRect(0, 0, W, H);
      for (const c of cols) {
        c.y += c.speed * dt;
        const row = Math.floor(c.y / SIZE);
        // a new digit enters at the head each time it reaches a new row; the digits behind it are left exactly as they are
        if (row !== c.row) { for (let r = row - c.row; r > 0; r--) c.glyphs.unshift(bit()); c.glyphs.length = c.len; c.row = row; }
        if (c.y - c.len * SIZE > H) { spawn(c, false); continue; }
        for (let k = c.len - 1; k >= 0; k--) {
          const y = c.y - k * SIZE;
          if (y < -SIZE || y > H) continue;
          if (k === 0) {
            ctx.globalAlpha = c.alpha;
            ctx.fillStyle = headColor;
            ctx.shadowColor = accent; ctx.shadowBlur = dark ? 8 : 0;
          } else {
            ctx.globalAlpha = c.alpha * Math.pow(1 - k / c.len, 1.8) * 0.8; // the trail melts away smoothly
            ctx.fillStyle = accent;
            ctx.shadowBlur = 0;
          }
          ctx.fillText(c.glyphs[k], c.x, y);
        }
      }
      ctx.globalAlpha = 1; ctx.shadowBlur = 0;
    };
    raf = requestAnimationFrame(draw);
    window.addEventListener('resize', fit);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', fit); };
  }, [mode]);
  return <canvas ref={ref} className="binary-rain" aria-hidden="true" />;
}
