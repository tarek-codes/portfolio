import {useEffect, useRef} from 'react';

/**
 * Lava theme: a light scatter of embers over both side margins, from top to bottom: small glowing dots and short
 * streaks that lift slowly, sway in a wandering draught, fade in and out, and cool from yellow to red. One canvas behind
 * the page; the CSS mask keeps the text column completely clear. It never takes clicks, pauses when the tab is hidden,
 * and is not drawn for reduced motion.
 */
type P = {line: boolean; x: number; y: number; vx: number; vy: number; r: number; phase: number; life: number; age: number};

const DOTS = 52, LINES = 26;

export default function LavaEmbers({mode}: {mode: 'light' | 'dark'}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const dark = mode === 'dark';
    let W = 0, H = 0, raf = 0, last = 0, now = 0;
    const ps: P[] = [];

    // particles are spread over the whole height of both side margins, and lift slowly upwards
    const spawn = (p: P, first: boolean) => {
      const right = Math.random() < 0.5;
      p.x = right ? W - Math.random() * W * 0.17 : Math.random() * W * 0.17;
      p.y = first ? Math.random() * H : H * (0.5 + Math.random() * 0.55);
      p.r = p.line ? 1 + Math.random() * 0.9 : 0.9 + Math.random() * 1.7;
      p.vy = -(p.line ? 34 + Math.random() * 46 : 12 + Math.random() * 22);
      p.vx = (Math.random() - 0.5) * (p.line ? 34 : 8); // streaks slant either way
      p.phase = Math.random() * Math.PI * 2;
      p.life = p.line ? 3 + Math.random() * 3 : 5 + Math.random() * 5;
      p.age = first ? Math.random() * p.life : 0;
    };
    const fit = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ps.length = 0;
      for (let i = 0; i < DOTS + LINES; i++) { const p = {line: i >= DOTS} as P; spawn(p, true); ps.push(p); }
    };
    fit();
    window.addEventListener('resize', fit);

    const draw = (t: number) => {
      raf = requestAnimationFrame(draw);
      if (document.hidden) { last = t; return; }
      const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
      last = t; now += dt;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over'; // additive: overlapping flames add up to a hot core
      for (const p of ps) {
        p.age += dt;
        if (p.age > p.life) { spawn(p, false); continue; }
        const k = p.age / p.life; // 0 = just born, 1 = gone
        p.vx += Math.sin(now * 1.4 + p.phase) * 10 * dt; // a slow, wandering draught
        p.x += p.vx * dt; p.y += p.vy * dt;
        const fade = Math.sin(Math.PI * k); // fades in, then out: nothing pops
        const hue = 44 - k * 36;
        if (p.line) {
          // a spark: a bright head with a tail that tapers away behind it, slanted along its direction of travel
          const a = fade * (0.7 + 0.3 * Math.sin(now * 16 + p.phase)) * (dark ? 0.95 : 0.7), light = dark ? 68 - k * 12 : 46;
          const tx = p.x - p.vx * 0.55, ty = p.y - p.vy * 0.55;
          const g = ctx.createLinearGradient(p.x, p.y, tx, ty);
          g.addColorStop(0, `hsla(${hue + 8}, 100%, ${light + 10}%, ${a})`);
          g.addColorStop(1, `hsla(${hue - 6}, 100%, ${light - 8}%, 0)`);
          ctx.strokeStyle = g; ctx.lineWidth = p.r; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(tx, ty); ctx.stroke();
          ctx.fillStyle = `hsla(${hue + 10}, 100%, ${light + 16}%, ${a})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.75, 0, Math.PI * 2); ctx.fill();
        } else {
          const a = fade * (0.5 + 0.2 * Math.sin(now * 7 + p.phase)) * (dark ? 0.95 : 0.6);
          const r = p.r * 3.6, light = dark ? 62 - k * 14 : 48;
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
          g.addColorStop(0, `hsla(${hue + 6}, 100%, ${light + 12}%, ${a})`);
          g.addColorStop(0.4, `hsla(${hue}, 100%, ${light}%, ${a * 0.4})`);
          g.addColorStop(1, `hsla(${hue}, 100%, ${light}%, 0)`);
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.globalCompositeOperation = 'source-over';
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', fit); };
  }, [mode]);

  return <canvas ref={ref} className="lava-embers" aria-hidden="true" />;
}
