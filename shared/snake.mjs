// The snake game's rules, shared by the browser (to play) and the server (to replay a run and check a score).
// A run is a seed plus one move per tick ('U' 'D' 'L' 'R'), so a score can only come from a game that really happened.

export const SIZE = 20;
export const MAX_TICKS = 20000;

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const VEC = {U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0]};
const OPPOSITE = {U: 'D', D: 'U', L: 'R', R: 'L'};

/** A new game: the snake starts in the middle heading right, with one piece of food placed. */
export function newGame(seed) {
  const g = {
    seed: seed >>> 0, next: null, snake: [[10, 10], [9, 10], [8, 10]], dir: 'R', food: [0, 0], score: 0, over: false, ticks: 0,
  };
  g.next = rng(g.seed);
  placeFood(g);
  return g;
}

function placeFood(g) {
  const taken = new Set(g.snake.map(([x, y]) => y * SIZE + x));
  const free = SIZE * SIZE - taken.size;
  if (free <= 0) { g.over = true; return; }
  let k = Math.floor(g.next() * free);
  for (let i = 0; i < SIZE * SIZE; i++) {
    if (taken.has(i)) continue;
    if (k-- === 0) { g.food = [i % SIZE, Math.floor(i / SIZE)]; return; }
  }
}

/** Moves the snake one cell. `want` is the direction asked for; turning straight back is ignored. */
export function step(g, want) {
  if (g.over) return g;
  if (VEC[want] && OPPOSITE[want] !== g.dir) g.dir = want;
  const [dx, dy] = VEC[g.dir];
  const head = [g.snake[0][0] + dx, g.snake[0][1] + dy];
  g.ticks++;
  const eats = head[0] === g.food[0] && head[1] === g.food[1];
  const body = eats ? g.snake : g.snake.slice(0, -1); // the tail moves away unless the snake grows
  if (head[0] < 0 || head[1] < 0 || head[0] >= SIZE || head[1] >= SIZE || body.some(([x, y]) => x === head[0] && y === head[1])) {
    g.over = true;
    return g;
  }
  g.snake.unshift(head);
  if (eats) { g.score++; placeFood(g); } else g.snake.pop();
  return g;
}

/** Plays a recorded run from its seed and returns the final game, or null when the run is not valid. */
export function replay(seed, moves) {
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) return null;
  if (typeof moves !== 'string' || !moves.length || moves.length > MAX_TICKS || /[^UDLR]/.test(moves)) return null;
  const g = newGame(seed);
  for (const m of moves) {
    if (g.over) return null; // moves after the snake died
    step(g, m);
  }
  return g;
}
