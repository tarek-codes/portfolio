import {useCallback, useEffect, useRef, useState} from 'react';
import {newGame, step, SIZE, MAX_TICKS} from '../shared/snake.mjs';
import './snake.css';

type Game = ReturnType<typeof newGame>;
type Dir = 'U' | 'D' | 'L' | 'R';
type Row = {name: string; score: number};

const KEYS: Record<string, Dir> = {ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'L', ArrowRight: 'R', w: 'U', s: 'D', a: 'L', d: 'R'};
const TICK_MS = 120;
const CELL = 22, GAP = 3;
const PX = SIZE * CELL;

/** GitHub's contribution-graph greens (the same in light and dark), a purple "merged" dot for the food, and its empty-square greys. */
const GREENS = ['#216e39', '#30a14e', '#40c463', '#9be9a8'];
const FOOD = '#8957e5';

const clean = (v: string) => v.toLowerCase().replace(/[^a-z]/g, '').slice(0, 16);

function draw(ctx: CanvasRenderingContext2D, g: Game, empty: string) {
  ctx.clearRect(0, 0, PX, PX);
  const sq = (x: number, y: number, c: string) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.roundRect(x * CELL + GAP / 2, y * CELL + GAP / 2, CELL - GAP, CELL - GAP, 3);
    ctx.fill();
  };
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) sq(x, y, empty);
  g.snake.forEach(([x, y]: number[], i: number) => sq(x, y, GREENS[i === 0 ? 0 : Math.min(1 + Math.floor(i / 8), 3)]));
  sq(g.food[0], g.food[1], FOOD);
}

export default function SnakeGame() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const game = useRef<Game | null>(null);
  const moves = useRef('');
  const queue = useRef<Dir[]>([]);
  const [name, setName] = useState(() => { try { return clean(localStorage.getItem('pf-snake-name') || ''); } catch { return ''; } });
  const [phase, setPhase] = useState<'idle' | 'playing' | 'over'>('idle');
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [offline, setOffline] = useState(false);
  const [note, setNote] = useState('');
  const ok = /^[a-z]{2,16}$/.test(name);

  const paint = useCallback(() => {
    const c = canvas.current, g = game.current;
    if (!c || !g) return;
    const empty = getComputedStyle(c).getPropertyValue('--snake-empty').trim() || '#ebedf0';
    draw(c.getContext('2d')!, g, empty);
  }, []);

  const loadBoard = useCallback(async () => {
    try {
      const r = await fetch('/api/leaderboard', {signal: AbortSignal.timeout(6000)});
      if (!r.ok) throw new Error();
      setRows(((await r.json()) as {top: Row[]}).top);
      setOffline(false);
    } catch { setOffline(true); }
  }, []);

  useEffect(() => { void loadBoard(); }, [loadBoard]);
  useEffect(() => { game.current = newGame(1); paint(); }, [paint]);
  // repaint when the light/dark mode or look changes (the empty square colour follows it)
  useEffect(() => {
    const mo = new MutationObserver(paint);
    mo.observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme', 'data-vibe']});
    return () => mo.disconnect();
  }, [paint]);

  const finish = useCallback(async (g: Game, run: string) => {
    setPhase('over');
    setScore(g.score);
    setBest((b) => Math.max(b, g.score));
    if (g.score < 1) { setNote('No points this time. Try again.'); return; }
    setNote('Checking your game…');
    try {
      const r = await fetch('/api/score', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({name, seed: g.seed, moves: run}), signal: AbortSignal.timeout(8000)});
      const data = (await r.json().catch(() => ({}))) as {top?: Row[]; error?: string};
      if (!r.ok) { setNote(data.error || 'Your score could not be saved.'); return; }
      if (data.top) { setRows(data.top); setOffline(false); }
      setNote(`Saved: ${g.score} for ${name}.`);
    } catch { setNote('Your score could not be saved (no connection to the server).'); }
  }, [name]);

  const start = () => {
    if (!ok) return;
    try { localStorage.setItem('pf-snake-name', name); } catch { /* not remembered */ }
    const seed = crypto.getRandomValues(new Uint32Array(1))[0];
    game.current = newGame(seed);
    moves.current = '';
    queue.current = [];
    setScore(0); setNote(''); setPhase('playing');
    paint();
    canvas.current?.focus({preventScroll: true});
  };

  // the game loop
  useEffect(() => {
    if (phase !== 'playing') return;
    const id = setInterval(() => {
      const g = game.current;
      if (!g || document.hidden) return; // a hidden tab pauses the game
      const want = queue.current.shift() ?? g.dir;
      moves.current += want;
      step(g, want);
      setScore(g.score);
      paint();
      if (g.over || moves.current.length >= MAX_TICKS) { clearInterval(id); void finish(g, moves.current); }
    }, TICK_MS);
    return () => clearInterval(id);
  }, [phase, paint, finish]);

  const turn = (d: Dir) => { if (queue.current.length < 2) queue.current.push(d); };

  // arrow keys / WASD steer while playing, and don't scroll the page
  useEffect(() => {
    if (phase !== 'playing') return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      const d = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
      if (!d) return;
      e.preventDefault();
      turn(d);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase]);

  // swipe on the board
  const touch = useRef<{x: number; y: number} | null>(null);
  const onTouchEnd = (e: React.TouchEvent) => {
    const s = touch.current, t = e.changedTouches[0];
    touch.current = null;
    if (!s || phase !== 'playing') return;
    const dx = t.clientX - s.x, dy = t.clientY - s.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U'));
  };

  return (
    <div className="snake">
      <div className="snake-play">
        <form className="snake-who" onSubmit={(e) => { e.preventDefault(); if (phase !== 'playing') start(); }}>
          <label htmlFor="snake-name" className="snake-label">GitHub username</label>
          <div className="snake-row">
            <input id="snake-name" className="snake-input" value={name} onChange={(e) => setName(clean(e.target.value))} placeholder="octocat" maxLength={16}
              autoComplete="off" autoCapitalize="none" spellCheck={false} disabled={phase === 'playing'} aria-describedby="snake-hint" />
            <button type="submit" className="snake-btn" disabled={!ok || phase === 'playing'}>{phase === 'over' ? 'Play again' : 'Play'}</button>
          </div>
          <p id="snake-hint" className="snake-hint">Small letters only, 2 to 16, no numbers. Arrow keys or WASD, or swipe on the board.</p>
        </form>
        <div className="snake-board" onTouchStart={(e) => { touch.current = {x: e.touches[0].clientX, y: e.touches[0].clientY}; }} onTouchEnd={onTouchEnd}>
          <div className="snake-stats" aria-live="polite"><span>Score <b>{score}</b></span><span>Best <b>{best}</b></span></div>
          <canvas ref={canvas} width={PX} height={PX} className="snake-canvas" tabIndex={0} role="img" aria-label="Snake game board" />
          {phase === 'idle' && <div className="snake-cover">{ok ? 'Press Play' : 'Enter a username to play'}</div>}
          {phase === 'over' && <div className="snake-cover"><b>Game over</b><span>{note}</span></div>}
        </div>
      </div>
      <div className="snake-top">
        <h3 className="snake-title">Top scorers</h3>
        {offline ? <p className="snake-hint">The leaderboard is not available right now.</p>
          : rows === null ? <p className="snake-hint">Loading…</p>
          : rows.length === 0 ? <p className="snake-hint">No scores yet. Be the first.</p>
          : <ol className="snake-list">{rows.map((r, i) => (
              <li key={r.name} className={r.name === name ? 'is-you' : undefined}><span className="snake-rank">{i + 1}</span><a href={`https://github.com/${r.name}`} target="_blank" rel="noopener noreferrer">{r.name}</a><b>{r.score}</b></li>
            ))}</ol>}
      </div>
    </div>
  );
}
