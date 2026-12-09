import {useLayoutEffect, useMemo, useRef, useState} from 'react';

/*
 * Forest theme: slender vines wrap round every section title (except About Me) and the profile picture, and grass grows along
 * the bottom of the footer. Nothing is there to begin with: each plant grows in step with the scrolling (scroll further and it
 * grows further; scroll back and it recedes). Leaves point outwards, so they never cover a title's icon or text. They are always
 * in the page but shown only by the Forest look (see .flora in vibes.css); reduced motion shows them fully grown.
 */

const TAU = Math.PI * 2;
const DEG = 180 / Math.PI;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mulberry = (seed: number) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/* ---------------- scroll-driven growth ---------------- */
type Plant = {el: Element; apply: (p: number) => void; last: number};
const plants = new Set<Plant>();
let frame = 0, bound = false;

function tick() {
  frame = 0;
  const vh = window.innerHeight, sy = window.scrollY;
  const max = Math.max(1, document.documentElement.scrollHeight - vh);
  const range = Math.max(420, vh * 0.7);
  plants.forEach((pl) => {
    const r = pl.el.getBoundingClientRect();
    if (!r.width && !r.height) return; // not shown (another look is on)
    // a plant starts growing when it is 90% of the way down the screen, and is fully grown 0.7 screens of scrolling later;
    // one already on screen at the top of the page starts at the very first scroll, so nothing is there beforehand
    const start = Math.max(0, Math.min(r.top + sy - vh * 0.9, max - range));
    const p = clamp((sy - start) / range);
    if (Math.abs(p - pl.last) > 0.002 || (p === 0) !== (pl.last === 0)) { pl.last = p; pl.apply(p); }
  });
}
const kick = () => { if (!frame) frame = requestAnimationFrame(tick); };

function useScrub(ref: React.RefObject<Element | null>, apply: (p: number) => void, deps: unknown[]) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { apply(1); return; }
    const pl: Plant = {el, apply, last: -1};
    plants.add(pl);
    if (!bound) { bound = true; window.addEventListener('scroll', kick, {passive: true}); window.addEventListener('resize', kick); }
    kick();
    return () => { plants.delete(pl); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

function useBox(ref: React.RefObject<Element | null>) {
  const [box, setBox] = useState({w: 0, h: 0});
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => { const r = el.getBoundingClientRect(); setBox((b) => (Math.round(r.width) === b.w && Math.round(r.height) === b.h ? b : {w: Math.round(r.width), h: Math.round(r.height)})); };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return box;
}

/* ---------------- geometry ---------------- */
type Pt = [number, number];
type Stem = {d: string; at: number; span: number; w: number; thin?: boolean};
type Leaf = {x: number; y: number; r: number; s: number; at: number; t: number};
type Blade = {x: number; y: number; d: string; at: number; span: number; t: number};
type Scene = {stems: Stem[]; leaves: Leaf[]; blades: Blade[]};

const pathOf = (pts: Pt[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
function pointAt(pts: Pt[], f: number) {
  const i = clamp(f) * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(i)), t = i - k, a = pts[k], b = pts[k + 1];
  return {x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) * DEG};
}
/** a little spiral, like a tendril, curling away from a point */
function curl(x: number, y: number, ang: number, size: number, dir: number): Pt[] {
  const a0 = ang / DEG, pts: Pt[] = [];
  for (let i = 0; i <= 22; i++) {
    const t = i / 22, a = a0 + dir * t * 2.6 * Math.PI, r = size * (1 - t * 0.85) * 0.45;
    pts.push([x + Math.cos(a0) * size * t * 0.8 + Math.cos(a - dir * Math.PI / 2) * r - Math.cos(a0 - dir * Math.PI / 2) * r, y + Math.sin(a0) * size * t * 0.8 + Math.sin(a - dir * Math.PI / 2) * r - Math.sin(a0 - dir * Math.PI / 2) * r]);
  }
  return pts;
}

type VineOpts = {w?: number; every?: number; size?: number; tendrils?: boolean; out?: (x: number, y: number) => number};
/**
 * a thin stem with leaves down its sides. If `out` is given (it returns the direction pointing away from the thing being
 * wrapped), the leaves fan outwards from it and so never lie over what the vine wraps.
 */
function vine(s: Scene, rnd: () => number, pts: Pt[], at: number, span: number, o: VineOpts = {}) {
  const n = Math.max(3, Math.floor(pts.length / (o.every ?? 6)));
  s.stems.push({d: pathOf(pts), at, span, w: o.w ?? 1.6});
  for (let i = 0; i < n; i++) {
    const f = (i + 0.5) / n, p = pointAt(pts, f), side = i % 2 ? 1 : -1;
    const size = (o.size ?? 16) * (0.75 + rnd() * 0.5);
    const r = o.out ? o.out(p.x, p.y) + side * (14 + rnd() * 34) : p.ang + side * (45 + rnd() * 30);
    s.leaves.push({x: p.x, y: p.y, r, s: size, at: at + f * span + 0.015, t: 1 + Math.floor(rnd() * 4)});
    if (o.tendrils && rnd() < 0.2) {
      const base = o.out ? o.out(p.x, p.y) : p.ang - side * 70;
      s.stems.push({d: pathOf(curl(p.x, p.y, base + side * 25, 11 + rnd() * 7, -side)), at: at + f * span + 0.02, span: 0.07, w: 1, thin: true});
    }
  }
}

/** points along the outline of a pill (a rounded bar), hugging it `pad` px out, running clockwise, round and back to the start */
function stadium(w: number, h: number, pad: number, startFrac: number, sweep: number, wave: (i: number) => number): Pt[] {
  const L = Math.max(0, w - h), r0 = h / 2 + pad, P = 2 * L + TAU * r0, N = 84, pts: Pt[] = [];
  for (let i = 0; i < N; i++) {
    const s = (((startFrac + (sweep * i) / (N - 1)) % 1) + 1) % 1 * P, pd = pad + wave(i), r = h / 2 + pd;
    let x: number, y: number;
    if (s < L) { x = h / 2 + s; y = -pd; }
    else if (s < L + Math.PI * r0) { const a = -Math.PI / 2 + (s - L) / r0; x = h / 2 + L + Math.cos(a) * r; y = h / 2 + Math.sin(a) * r; }
    else if (s < 2 * L + Math.PI * r0) { x = h / 2 + L - (s - L - Math.PI * r0); y = h + pd; }
    else { const a = Math.PI / 2 + (s - 2 * L - Math.PI * r0) / r0; x = h / 2 + Math.cos(a) * r; y = h / 2 + Math.sin(a) * r; }
    pts.push([x, y]);
  }
  return pts;
}

/** a vine wrapped all the way round a section title's pill, close against its edge, with a short sprig reaching out to the right */
function titleScene(w: number, h: number, seed: number): Scene {
  const rnd = mulberry(seed), s: Scene = {stems: [], leaves: [], blades: []};
  const away = (x: number, y: number) => Math.atan2(y - h / 2, x - clamp(x, h / 2, w - h / 2)) * DEG; // straight out from the pill
  vine(s, rnd, stadium(w, h, 1.5, 0.62, 1.04, (i) => 1.4 * Math.sin(i * 0.5)), 0, 0.6, {every: 5, size: 15, tendrils: true, w: 1.8, out: away});
  const sprig: Pt[] = [];
  for (let i = 0; i <= 18; i++) { const t = i / 18; sprig.push([w + 3 + t * 64, h / 2 - 1 - t * 9 + Math.sin(t * 6) * 5]); }
  vine(s, rnd, sprig, 0.45, 0.22, {every: 5, size: 13, out: () => -75});
  s.stems.push({d: pathOf(curl(sprig[18][0], sprig[18][1], -8, 11, -1)), at: 0.66, span: 0.08, w: 1.1, thin: true});
  return s;
}

/** two vines wound close round the portrait's oval, weaving over and under each other, leaves fanning outwards */
function wreathScene(w: number, h: number): Scene {
  const rnd = mulberry(5), s: Scene = {stems: [], leaves: [], blades: []}, cx = w / 2, cy = h / 2;
  const away = (x: number, y: number) => Math.atan2(y - cy, x - cx) * DEG;
  const ring = (start: number, sweep: number, amp: number, ph: number) => {
    const pts: Pt[] = [];
    for (let i = 0; i < 120; i++) {
      const t = start + (sweep * i) / 119, off = 2 + amp * Math.sin(t * 6 + ph);
      pts.push([cx + Math.cos(t) * (w / 2 + off), cy + Math.sin(t) * (h / 2 + off)]);
    }
    return pts;
  };
  vine(s, rnd, ring(Math.PI * 0.6, TAU * 1.02, 3, 0.4), 0, 0.8, {every: 6, size: 19, tendrils: true, w: 1.9, out: away});
  vine(s, rnd, ring(Math.PI * 1.7, -TAU * 0.62, 3, 0.4 + Math.PI), 0.1, 0.6, {every: 8, size: 16, w: 1.4, out: away});
  return s;
}

/** tufts of grass along the bottom, each a fan of tapering blades, growing outwards from the middle */
function footerScene(w: number, h: number): Scene {
  const rnd = mulberry(23), s: Scene = {stems: [], leaves: [], blades: []};
  const tufts = Math.ceil(w / 34);
  for (let i = 0; i < tufts; i++) {
    const cx = (i + 0.5) * (w / tufts) + (rnd() - 0.5) * 18, at0 = (Math.abs(cx - w / 2) / (w / 2)) * 0.45;
    const tallest = 36 + rnd() * 78, count = 6 + Math.floor(rnd() * 5);
    for (let k = 0; k < count; k++) {
      const fan = (k / (count - 1) - 0.5) * 2; // -1 (left) .. 1 (right)
      const H = tallest * (1 - Math.abs(fan) * (0.25 + rnd() * 0.35)) * (0.8 + rnd() * 0.3), bw = 1.8 + rnd() * 2.2;
      const tx = fan * (10 + rnd() * 18) + (rnd() - 0.5) * 12;                 // the tip leans away from the middle of the tuft
      const bend = tx * 0.55 + (rnd() - 0.5) * 8;                              // and the blade curves as it rises
      const d = `M${-bw},0 Q${(-bw * 0.4 + bend * 0.35).toFixed(1)},${(-H * 0.6).toFixed(1)} ${tx.toFixed(1)},${(-H).toFixed(1)} Q${(bw * 0.6 + bend * 0.6).toFixed(1)},${(-H * 0.5).toFixed(1)} ${bw},0 Z`;
      s.blades.push({x: cx + fan * 7 + (rnd() - 0.5) * 6, y: h + 3, d, at: at0 + rnd() * 0.06, span: 0.26, t: 1 + Math.floor(rnd() * 3)});
    }
  }
  return s;
}

/* ---------------- drawing ---------------- */
// a leaf with a pointed tip and a slightly lopsided outline; its lower half is shaded and a curved vein runs down the middle
const LEAF = 'M0,0 C2,-6 11,-10 22,-1 C13,5 5,6 0,0 Z';
const LEAF_SHADE = 'M0.5,0 Q11,-3.5 21,-1 C13,5 5,6 0,0 Z';
const LEAF_VEIN = 'M0.5,0 Q11,-3.5 20,-1';

function SceneSvg({scene, w, h}: {scene: Scene; w: number; h: number}) {
  const ref = useRef<SVGSVGElement>(null);
  const stems = useRef<(SVGPathElement | null)[]>([]);
  const leaves = useRef<(SVGGElement | null)[]>([]);
  const blades = useRef<(SVGPathElement | null)[]>([]);
  useScrub(ref, (p) => {
    scene.stems.forEach((st, i) => {
      const el = stems.current[i]; if (!el) return;
      const g = clamp((p - st.at) / st.span);
      el.style.strokeDashoffset = String(1 - g);
      el.style.opacity = g > 0.001 ? '' : '0'; // nothing at all until it starts growing
    });
    scene.leaves.forEach((l, i) => { const el = leaves.current[i]; if (el) el.style.transform = `translate(${l.x}px, ${l.y}px) rotate(${l.r}deg) scale(${(clamp((p - l.at) / 0.06) * l.s) / 22})`; });
    scene.blades.forEach((b, i) => { const el = blades.current[i]; if (el) el.style.transform = `translate(${b.x}px, ${b.y}px) scale(1, ${clamp((p - b.at) / b.span)})`; });
  }, [scene]);
  return (
    <svg ref={ref} width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      {scene.stems.map((st, i) => (
        <path key={i} ref={(el) => { stems.current[i] = el; }} d={st.d} pathLength={1} className={st.thin ? 'fl-stem fl-thin' : 'fl-stem'} strokeWidth={st.w} strokeDasharray={1} style={{strokeDashoffset: 1, opacity: 0}} />
      ))}
      {scene.leaves.map((l, i) => (
        <g key={i} ref={(el) => { leaves.current[i] = el; }} className="fl-leaf" style={{transform: `translate(${l.x}px, ${l.y}px) scale(0)`}}>
          <path d={LEAF} className={`fl-l${l.t}`} />
          <path d={LEAF_SHADE} className="fl-shade" />
          <path d={LEAF_VEIN} className="fl-rib" />
        </g>
      ))}
      {scene.blades.map((b, i) => <path key={i} ref={(el) => { blades.current[i] = el; }} d={b.d} className={`fl-blade fl-g${b.t}`} style={{transform: `translate(${b.x}px, ${b.y}px) scale(1, 0)`}} />)}
    </svg>
  );
}

/** A vine wrapped round a section title (the box is the title's pill). */
export function TitleSprout({seed = 3}: {seed?: number}) {
  const ref = useRef<HTMLSpanElement>(null);
  const {w, h} = useBox(ref);
  const scene = useMemo(() => (w ? titleScene(w, h, seed + Math.round(w / 9)) : null), [w, h, seed]);
  return <span ref={ref} className="flora fl-title" aria-hidden="true">{scene && <SceneSvg scene={scene} w={w} h={h} />}</span>;
}

/** Vines wound round the portrait (the box is the photo). */
export function PhotoWreath() {
  const ref = useRef<HTMLDivElement>(null);
  const {w, h} = useBox(ref);
  const scene = useMemo(() => (w ? wreathScene(w, h) : null), [w, h]);
  return <div ref={ref} className="flora fl-wreath" aria-hidden="true">{scene && <SceneSvg scene={scene} w={w} h={h} />}</div>;
}

/** Tufts of grass along the bottom of the footer. */
export function FooterGrowth() {
  const ref = useRef<HTMLDivElement>(null);
  const {w, h} = useBox(ref);
  const scene = useMemo(() => (w ? footerScene(w, h) : null), [w, h]);
  return <div ref={ref} className="flora fl-footer" aria-hidden="true">{scene && <SceneSvg scene={scene} w={w} h={h} />}</div>;
}
