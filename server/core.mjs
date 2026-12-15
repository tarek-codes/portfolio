// The portfolio's tiny API. Anyone can READ content; every change needs the admin password.
//   GET    /api/content              edited content (public)
//   POST   /api/visit                {id} -> {count}  counts a unique visitor (public; ids are hashed, never stored raw)
//   GET    /api/visitors             {count}  unique visitors so far (public)
//   GET    /api/leaderboard          {top:[{name,score}]}  snake high scores (public)
//   POST   /api/score                {name,seed,moves} -> {top,score}  the run is replayed on the server; only a real game counts (public)
//   POST   /api/login                {password} -> {token}
//   GET    /api/session              checks a token
//   PUT    /api/content/:name        {value}  (auth)   save a collection
//   DELETE /api/content/:name                 (auth)   drop edits, back to the built-in default
//   GET    /api/geocode?q=           (auth)  place search for the travel form
//   GET    /api/search?type=&q=      (auth)  movie / series search
//   GET    /api/music?type=&q=       (auth)  artist / track / album / genre search (Deezer's free public API)
//   GET    /api/letterboxd?user=     (auth)  a Letterboxd diary (public RSS feed)
// The password is never stored: only an scrypt hash of it (ADMIN_PASSWORD_HASH), plus a secret for signing sessions.
import crypto from 'node:crypto';
import schema from '../shared/schema.json' with {type: 'json'};
import {createStore} from './store.mjs';
import {replay} from '../shared/snake.mjs';

const COLLECTIONS = schema.collections;
const TOKEN_TTL_MS = 4 * 60 * 60 * 1000; // a stolen token dies fast; to cut off every session at once, change ADMIN_SESSION_SECRET
const MAX_JSON_BYTES = 200 * 1024;
const UA = 'portfolio-admin/1.0 (personal site)';

let store;
const getStore = () => (store ||= createStore());

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

/* ---------------- auth ---------------- */

const b64u = (buf) => Buffer.from(buf).toString('base64url');

function verifyPassword(password) {
  const stored = (process.env.ADMIN_PASSWORD_HASH || '').trim().replace(/^["']|["']$/g, ''); // tolerate quotes pasted into the host's env form
  const [scheme, saltB64, hashB64] = stored.split(':');
  if (scheme !== 'scrypt' || !saltB64 || !hashB64) throw new HttpError(503, 'Admin is not set up on this server.');
  const expected = Buffer.from(hashB64, 'base64');
  const actual = crypto.scryptSync(String(password), Buffer.from(saltB64, 'base64'), expected.length);
  return crypto.timingSafeEqual(actual, expected);
}

function secret() {
  const s = (process.env.ADMIN_SESSION_SECRET || '').trim().replace(/^["']|["']$/g, '');
  if (!s || s.length < 16) throw new HttpError(503, 'Admin is not set up on this server.');
  return s;
}

function signToken() {
  const payload = b64u(JSON.stringify({exp: Date.now() + TOKEN_TTL_MS, n: crypto.randomBytes(8).toString('hex')}));
  const sig = crypto.createHmac('sha256', secret()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function checkToken(headers) {
  const m = /^Bearer (.+)$/.exec(headers.authorization || headers.Authorization || '');
  if (!m) throw new HttpError(401, 'Please sign in.');
  const [payload, sig] = m[1].split('.');
  if (!payload || !sig) throw new HttpError(401, 'Please sign in.');
  const want = crypto.createHmac('sha256', secret()).update(payload).digest('base64url');
  const a = Buffer.from(sig), b = Buffer.from(want);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) throw new HttpError(401, 'Please sign in.');
  let exp = 0;
  try { exp = JSON.parse(Buffer.from(payload, 'base64url').toString()).exp; } catch { /* falls through */ }
  if (!(exp > Date.now())) throw new HttpError(401, 'Your session expired. Please sign in again.');
}

/* a per-IP brake on password guessing: 10 tries per 15 minutes. Counted in the shared store when there is one (Vercel runs many
   instances, so an in-memory count alone could be dodged); otherwise in memory. */
const attempts = new Map();
async function brake(ip) {
  const s = getStore();
  let n;
  if (s.hit) n = await s.hit(`login:${ip}`, 900);
  else {
    const now = Date.now();
    if (attempts.size > 5000) attempts.clear();
    let rec = attempts.get(ip);
    if (!rec || rec.reset < now) attempts.set(ip, (rec = {count: 0, reset: now + 15 * 60 * 1000}));
    n = ++rec.count;
  }
  if (n > 10) throw new HttpError(429, 'Too many attempts. Try again in a few minutes.');
}

/* ---------------- unique visitors ---------------- */

/* the id is a random string the browser makes up; we keep only a salted hash of it. Per IP, only a few visits an hour,
   so the count can't be inflated by a script inventing ids. */
const visitsByIp = new Map();
function visitBrake(ip) {
  const now = Date.now();
  if (visitsByIp.size > 5000) visitsByIp.clear();
  const rec = visitsByIp.get(ip);
  if (!rec || rec.reset < now) { visitsByIp.set(ip, {count: 1, reset: now + 60 * 60 * 1000}); return; }
  if (++rec.count > 10) throw new HttpError(429, 'Too many visits from this address.');
}

/* ---------------- snake leaderboard ---------------- */

/* a few finished games per IP per hour; the run itself is replayed by the server, so a score can't simply be made up */
const scoresByIp = new Map();
function scoreBrake(ip) {
  const now = Date.now();
  if (scoresByIp.size > 5000) scoresByIp.clear();
  const rec = scoresByIp.get(ip);
  if (!rec || rec.reset < now) { scoresByIp.set(ip, {count: 1, reset: now + 60 * 60 * 1000}); return; }
  if (++rec.count > 60) throw new HttpError(429, 'Too many games from this address. Try again later.');
}

/* ---------------- validation: only known fields, sane types ---------------- */

const URL_OK = /^(https?:\/\/|\/|mailto:|#)/i;
const bad = (path, msg) => new HttpError(400, `${path}: ${msg}`);
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);

function cleanField(field, v, path) {
  const where = `${path}${field.label ? ` (${field.label})` : ''}`;
  switch (field.type) {
    case 'text': case 'textarea': {
      if (typeof v !== 'string') throw bad(where, 'must be text');
      const s = v.trim();
      if (s.length > (field.type === 'textarea' ? 20000 : 2000)) throw bad(where, 'is too long');
      return s;
    }
    case 'url': {
      if (typeof v !== 'string') throw bad(where, 'must be a link');
      const s = v.trim();
      if (s && !URL_OK.test(s)) throw bad(where, 'must start with https://, http://, mailto: or /');
      return s;
    }
    case 'embed': {
      if (typeof v !== 'string') throw bad(where, 'must be a link');
      const s = v.trim();
      if (s && !/^https:\/\//i.test(s)) throw bad(where, 'must start with https://');
      return s;
    }
    case 'number': {
      const n = typeof v === 'number' ? v : Number(v);
      if (!Number.isFinite(n)) throw bad(where, 'must be a number');
      if (field.min !== undefined && n < field.min) throw bad(where, `must be at least ${field.min}`);
      if (field.max !== undefined && n > field.max) throw bad(where, `must be at most ${field.max}`);
      return n;
    }
    case 'select': {
      if (!field.options.includes(v)) throw bad(where, `must be one of ${field.options.join(', ')}`);
      return v;
    }
    case 'strings': {
      const arr = Array.isArray(v) ? v : typeof v === 'string' ? v.split('\n') : null;
      if (!arr || arr.length > 300) throw bad(where, 'must be a list');
      return arr.map((x) => {
        if (typeof x !== 'string') throw bad(where, 'must be a list of text');
        if (x.length > 4000) throw bad(where, 'has an item that is too long');
        return x.trim();
      }).filter(Boolean);
    }
    case 'list': {
      if (!Array.isArray(v) || v.length > 300) throw bad(where, 'must be a list');
      return v.map((item, i) => cleanObject(field.fields, item, `${path}[${i + 1}]`));
    }
    default: throw bad(where, 'unsupported field');
  }
}

function cleanObject(fields, input, path) {
  if (!isObj(input)) throw bad(path, 'must be an object');
  const out = {};
  for (const f of fields) {
    const v = input[f.key];
    const empty = v === undefined || v === null || v === '';
    if (empty) {
      if (f.required) throw bad(`${path}.${f.key}`, `${f.label} is required`);
      if (f.type === 'strings' || f.type === 'list') out[f.key] = [];
      continue;
    }
    out[f.key] = cleanField(f, v, `${path}.${f.key}`);
  }
  return out;
}

function validate(name, value) {
  const def = COLLECTIONS[name];
  if (!def) throw new HttpError(404, 'Unknown collection.');
  let cleaned;
  if (def.kind === 'object') cleaned = cleanObject(def.fields, value, name);
  else {
    if (!Array.isArray(value) || value.length > 500) throw bad(name, 'must be a list of up to 500 items');
    cleaned = value.map((item, i) => cleanObject(def.fields, item, `${def.label} #${i + 1}`));
  }
  if (Buffer.byteLength(JSON.stringify(cleaned)) > MAX_JSON_BYTES) throw bad(name, 'is too large');
  return cleaned;
}

/* ---------------- search ---------------- */

const decode = (s = '') =>
  s.replace(/<!\[CDATA\[|\]\]>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n));
const stripTags = (s = '') => decode(s.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const short = (s, n = 220) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

/** fetch with one retry, and a friendly error if the other service can't be reached */
async function fetchRetry(url, init) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fetch(url, {...init, signal: AbortSignal.timeout(12000)});
    } catch {
      if (attempt >= 1) throw new HttpError(502, 'Could not reach the search service. Please try again.');
      await new Promise((r) => setTimeout(r, 400));
    }
  }
}

async function getJson(url, headers = {}) {
  const init = {headers: {'User-Agent': UA, Accept: 'application/json', ...headers}};
  let r = await fetchRetry(url, init);
  if (r.status === 429) { // asked to slow down: wait as told (up to 8s) and try once more
    const wait = Math.min(Number(r.headers.get('retry-after')) || 2, 8);
    await new Promise((res) => setTimeout(res, wait * 1000));
    r = await fetchRetry(url, init);
  }
  if (!r.ok) throw new HttpError(502, r.status === 429 ? 'The search service is busy. Try again in a few seconds.' : `The search service answered ${r.status}.`);
  return r.json();
}

async function tmdb(type, q) {
  const key = process.env.TMDB_API_KEY;
  const path = type === 'series' ? 'tv' : 'movie';
  const bearer = key.startsWith('eyJ');
  const url = `https://api.themoviedb.org/3/search/${path}?query=${encodeURIComponent(q)}&include_adult=false${bearer ? '' : `&api_key=${encodeURIComponent(key)}`}`;
  const data = await getJson(url, bearer ? {Authorization: `Bearer ${key}`} : {});
  return (data.results || []).slice(0, 12).map((r) => ({
    title: r.title || r.name,
    year: String((r.release_date || r.first_air_date || '').slice(0, 4)),
    kind: type,
    poster: r.poster_path ? `https://image.tmdb.org/t/p/w342${r.poster_path}` : '',
    overview: short(r.overview || ''),
    link: type === 'movie' ? `https://letterboxd.com/tmdb/${r.id}/` : `https://www.themoviedb.org/tv/${r.id}`,
  }));
}

/**
 * Search-as-you-type: the last word is often unfinished ("game of thr"). If nothing found matches what was typed,
 * search the finished words instead and keep only titles that contain the whole typed text.
 */
async function withPartialWords(q, find, titleOf) {
  const typed = q.toLowerCase();
  const words = q.split(/\s+/);
  const first = await find(q);
  if (first.some((r) => titleOf(r).toLowerCase().includes(typed)) || words.length < 2) return first;
  const base = (await find(words.slice(0, -1).join(' '))).filter((r) => titleOf(r).toLowerCase().includes(typed));
  return base.length ? base : first;
}

async function tvmaze(q) {
  const find = (term) => getJson(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(term)}`);
  const data = await withPartialWords(q, find, ({show}) => show.name);
  return data.slice(0, 12).map(({show}) => ({
    title: show.name,
    year: String((show.premiered || '').slice(0, 4)),
    kind: 'series',
    poster: (show.image && (show.image.medium || show.image.original) || '').replace(/^http:/, 'https:'),
    overview: short(stripTags(show.summary || '')),
    link: show.url || '',
  }));
}

async function wikipediaFilms(q) {
  const url = 'https://en.wikipedia.org/w/api.php?action=query&format=json&generator=search&gsrlimit=10' +
    `&gsrsearch=${encodeURIComponent(`${q}${/[\p{L}\p{N}]$/u.test(q) ? '*' : ''} film`)}&prop=pageimages|extracts&piprop=thumbnail&pithumbsize=400` +
    '&exintro=1&explaintext=1&exsentences=2&exlimit=max';
  const data = await getJson(url);
  const pages = Object.values((data.query && data.query.pages) || {}).sort((a, b) => a.index - b.index);
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const seen = new Set();
  return pages
    .filter((p) => /\bfilm\b/i.test(p.extract || '') || /film\)/.test(p.title))
    .filter((p) => words.every((w) => p.title.toLowerCase().includes(w))) // the title itself must match, not just mention the query
    .slice(0, 10)
    .map((p) => {
      const title = p.title.replace(/\s*\(.*?\)\s*$/, '');
      const year = (p.title.match(/\((\d{4}) film\)/) || (p.extract || '').match(/\b((?:19|20)\d{2})\b/) || [])[1] || '';
      return {
        _page: p.title,
        title, year, kind: 'movie', poster: (p.thumbnail && p.thumbnail.source) || '',
        overview: short((p.extract || '').replace(/\s+/g, ' ')),
        link: `https://letterboxd.com/search/${encodeURIComponent(title)}/`,
      };
    })
    .filter((r) => { const k = `${r.title}|${r.year}`; if (seen.has(k)) return false; seen.add(k); return true; });
}

/** Wikipedia's search doesn't return film posters (they are fair-use images), but each article names its poster file in the infobox. Two batched requests cover every result. */
async function addInfoboxPosters(results) {
  const missing = results.filter((r) => !r.poster && r._page);
  if (!missing.length) return;
  try {
    const titles = missing.map((r) => r._page).join('|');
    const d = await getJson(`https://en.wikipedia.org/w/api.php?action=query&format=json&prop=revisions&rvprop=content&rvslots=main&rvsection=0&titles=${encodeURIComponent(titles)}`);
    const fileOf = new Map();
    for (const pg of Object.values(d.query?.pages || {})) {
      const text = (pg.revisions?.[0]?.slots?.main?.['*'] || '').replace(/<!--[\s\S]*?-->/g, '');
      const m = text.match(/\|\s*image\s*=\s*(?:\[\[(?:File|Image):)?([^\n|\]]+)/i);
      if (m && /\.(jpe?g|png|webp)\s*$/i.test(m[1])) fileOf.set(pg.title, m[1].trim().replace(/_/g, ' '));
    }
    const names = [...new Set(fileOf.values())];
    if (!names.length) return;
    const info = await getJson(`https://en.wikipedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url&iiurlwidth=400&titles=${encodeURIComponent(names.map((n) => `File:${n}`).join('|'))}`);
    const urlOf = new Map(Object.values(info.query?.pages || {}).map((pg) => [String(pg.title || '').replace(/^File:/, '').replace(/_/g, ' '), pg.imageinfo?.[0]?.thumburl || '']));
    for (const r of missing) {
      const url = urlOf.get(fileOf.get(r._page) || '');
      if (url) r.poster = url.replace(/^http:/, 'https:').split('?')[0];
    }
  } catch { /* posters are optional: the result still shows without one */ }
}

async function imdbMovies(q) {
  const clean = q.toLowerCase().replace(/[^a-z0-9]/g, '');
  const bucket = clean[0] || 'x';
  const d = await getJson(`https://v3.sg.media-imdb.com/suggestion/${bucket}/${encodeURIComponent(q)}.json`);
  return (d.d || [])
    .filter((r) => !r.qid || r.qid === 'movie' || r.qid === 'tvMovie')
    .slice(0, 12)
    .map((r) => ({
      title: r.l || '',
      year: r.y ? String(r.y) : '',
      kind: 'movie',
      poster: r.i?.imageUrl ? r.i.imageUrl.replace(/\._V1_\.jpg$/i, '._V1_UX300_.jpg') : '',
      overview: r.s || '',
      link: r.id ? `https://www.imdb.com/title/${r.id}/` : `https://letterboxd.com/search/${encodeURIComponent(r.l || '')}/`,
    }))
    .filter((r) => r.title);
}

const searchCache = new Map();
async function search(type, q) {
  if (!['movie', 'series'].includes(type)) throw new HttpError(400, 'type must be movie or series.');
  q = String(q || '').trim();
  if (q.length < 2 || q.length > 100) throw new HttpError(400, 'Type at least 2 characters.');
  const key = `${type}|${q.toLowerCase()}`;
  const hit = searchCache.get(key);
  if (hit && Date.now() - hit.at < 10 * 60 * 1000) return hit.data;
  let data;
  if (process.env.TMDB_API_KEY) data = {source: 'TMDB', results: await tmdb(type, q)};
  else if (type === 'series') data = {source: 'TVmaze', results: await tvmaze(q)};
  else {
    let results = [];
    try { results = await imdbMovies(q); } catch { results = []; }
    if (results.length > 0) {
      data = {source: 'IMDb', results};
    } else {
      results = await withPartialWords(q, wikipediaFilms, (r) => r.title);
      await addInfoboxPosters(results);
      results.forEach((r) => delete r._page);
      data = {source: 'Wikipedia', results};
    }
  }
  if (searchCache.size > 200) searchCache.clear();
  searchCache.set(key, {at: Date.now(), data});
  return data;
}

async function letterboxd(user) {
  if (!/^[A-Za-z0-9_-]{1,40}$/.test(user || '')) throw new HttpError(400, 'Enter a Letterboxd username.');
  const r = await fetchRetry(`https://letterboxd.com/${encodeURIComponent(user)}/rss/`, {headers: {'User-Agent': UA}});
  if (r.status === 404) throw new HttpError(404, 'No Letterboxd profile with that username.');
  if (!r.ok) throw new HttpError(502, `Letterboxd answered ${r.status}.`);
  const xml = await r.text();
  const tag = (block, name) => {
    const m = block.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`));
    return m ? decode(m[1]).trim() : '';
  };
  const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => m[1]);
  const results = items
    .map((it) => {
      const title = tag(it, 'letterboxd:filmTitle');
      const poster = (decode(tag(it, 'description')).match(/<img src="([^"]+)"/) || [])[1] || '';
      return {
        title, year: tag(it, 'letterboxd:filmYear'), kind: 'movie', poster,
        rating: tag(it, 'letterboxd:memberRating'), watchedOn: tag(it, 'letterboxd:watchedDate'), link: tag(it, 'link'),
        overview: '',
      };
    })
    .filter((x) => x.title);
  return {source: 'Letterboxd', results};
}

/* ---------------- music search (Deezer's public API: free, no key) ---------------- */

const musicCache = new Map();
let genreList;
async function music(type, q) {
  if (!['artist', 'track', 'album', 'genre'].includes(type)) throw new HttpError(400, 'type must be artist, track, album or genre.');
  q = String(q || '').trim();
  if (type !== 'genre' && (q.length < 2 || q.length > 100)) throw new HttpError(400, 'Type at least 2 characters.');
  const key = `${type}|${q.toLowerCase()}`;
  const hit = musicCache.get(key);
  if (hit && Date.now() - hit.at < 10 * 60 * 1000) return hit.data;
  let results;
  if (type === 'genre') {
    genreList ||= (await getJson('https://api.deezer.com/genre')).data || [];
    results = genreList
      .filter((g) => g.id !== 0 && g.name.toLowerCase().includes(q.toLowerCase()))
      .map((g) => ({title: g.name, subtitle: '', artist: '', image: g.picture_big || '', link: ''}));
  } else if (type === 'artist') {
    const d = await getJson(`https://api.deezer.com/search/artist?limit=12&q=${encodeURIComponent(q)}`);
    results = (d.data || []).map((a) => ({title: a.name, subtitle: '', artist: '', image: a.picture_big || '', link: a.link || ''}));
  } else if (type === 'album') {
    const d = await getJson(`https://api.deezer.com/search/album?limit=15&q=${encodeURIComponent(q)}`);
    results = (d.data || []).map((a) => ({title: a.title, subtitle: '', artist: a.artist?.name || '', image: a.cover_big || '', link: a.link || ''}));
  } else {
    const d = await getJson(`https://api.deezer.com/search/track?limit=15&q=${encodeURIComponent(q)}`);
    results = (d.data || []).map((s) => ({title: s.title_short || s.title, subtitle: s.album?.title || '', artist: s.artist?.name || '', image: s.album?.cover_big || '', link: s.link || ''}));
  }
  const data = {source: 'Deezer', results};
  if (musicCache.size > 200) musicCache.clear();
  musicCache.set(key, {at: Date.now(), data});
  return data;
}

/* ---------------- Spotify (OAuth Liked Songs + public playlist fallback) ---------------- */

async function spotifyExchange(body) {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  if (!clientId) throw new HttpError(400, 'SPOTIFY_CLIENT_ID is not set in .env.');
  const {code, redirectUri, codeVerifier} = body || {};
  if (!code || !redirectUri) throw new HttpError(400, 'Missing code or redirectUri.');
  const form = new URLSearchParams({
    grant_type: 'authorization_code',
    code: String(code),
    redirect_uri: String(redirectUri),
    client_id: clientId,
  });
  if (codeVerifier) form.set('code_verifier', String(codeVerifier));
  const headers = {'Content-Type': 'application/x-www-form-urlencoded'};
  if (clientSecret) {
    headers.Authorization = `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`;
  }
  const r = await fetchRetry('https://accounts.spotify.com/api/token', {method: 'POST', headers, body: form.toString()});
  const data = await r.json();
  if (!r.ok) throw new HttpError(r.status, data.error_description || data.error || 'Spotify token exchange failed.');
  return {accessToken: data.access_token, expiresIn: data.expires_in};
}

async function spotifyLiked(spotifyToken) {
  if (!spotifyToken) throw new HttpError(400, 'Connect Spotify or paste an access token first.');
  const d = await getJson('https://api.spotify.com/v1/me/tracks?limit=50', {Authorization: `Bearer ${spotifyToken}`});
  const results = (d.items || []).map((it) => {
    const t = it.track || {};
    const artist = (t.artists || []).map((a) => a.name).join(', ');
    const imgs = t.album?.images || [];
    const image = imgs[1]?.url || imgs[0]?.url || '';
    return {
      title: t.name || '',
      artist,
      subtitle: t.album?.name || '',
      image,
      link: t.external_urls?.spotify || '',
    };
  }).filter((r) => r.title);
  return {source: 'Spotify Liked Songs', results};
}

async function spotifyPlaylist(rawUrl) {
  const m = String(rawUrl || '').match(/playlist\/([A-Za-z0-9]+)/);
  if (!m) throw new HttpError(400, 'Paste a valid Spotify playlist URL (open.spotify.com/playlist/...).');
  const r = await fetchRetry(`https://open.spotify.com/embed/playlist/${m[1]}`, {headers: {'User-Agent': UA}});
  if (!r.ok) throw new HttpError(502, `Spotify answered ${r.status}.`);
  const html = await r.text();
  const nextData = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (!nextData) throw new HttpError(502, 'Could not read tracks from that playlist. Make sure it is public.');
  const parsed = JSON.parse(nextData[1]);
  const entity = parsed?.props?.pageProps?.state?.data?.entity || {};
  const tracks = entity.trackList || [];
  const cover = entity.coverArt?.sources?.[0]?.url || '';
  const results = tracks.map((t) => ({
    title: t.title || '',
    artist: t.subtitle || '',
    subtitle: entity.name || 'Spotify Playlist',
    image: cover,
    link: t.uri ? `https://open.spotify.com/track/${t.uri.split(':').pop()}` : `https://open.spotify.com/playlist/${m[1]}`,
  })).filter((t) => t.title);
  return {source: 'Spotify Playlist', results};
}

/* ---------------- games search (Steam Store public API: free, no key; Wikipedia fallback) ---------------- */

// place search for the travel form (OpenStreetMap Nominatim: free, no key; usage policy asks for a real User-Agent and low volume)
const geoCache = new Map();
async function geocode(q) {
  q = String(q || '').trim();
  if (q.length < 2 || q.length > 100) throw new HttpError(400, 'Type at least 2 characters.');
  const key = q.toLowerCase();
  const hit = geoCache.get(key);
  if (hit && Date.now() - hit.at < 60 * 60 * 1000) return hit.data;
  const d = await getJson(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&addressdetails=1&accept-language=en&q=${encodeURIComponent(q)}`);
  const results = (Array.isArray(d) ? d : []).map((x) => {
    const a = x.address || {};
    const name = x.name || (x.display_name || '').split(',')[0].trim();
    const area = [a.state_district || a.county || a.city || a.state, a.country].filter(Boolean).join(', ');
    return {name, area, label: x.display_name || name, lat: Math.round(Number(x.lat) * 1e5) / 1e5, lon: Math.round(Number(x.lon) * 1e5) / 1e5};
  }).filter((r) => r.name && Number.isFinite(r.lat) && Number.isFinite(r.lon));
  const data = {results};
  if (geoCache.size > 200) geoCache.clear();
  geoCache.set(key, {at: Date.now(), data});
  return data;
}

const gamesCache = new Map();
async function gamesSearch(q) {
  q = String(q || '').trim();
  if (q.length < 2 || q.length > 100) throw new HttpError(400, 'Type at least 2 characters.');
  const key = q.toLowerCase();
  const hit = gamesCache.get(key);
  if (hit && Date.now() - hit.at < 10 * 60 * 1000) return hit.data;

  const d = await getJson(`https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(q)}&l=english&cc=US`);
  let results = (d.items || []).slice(0, 12).map((it) => {
    const plats = [];
    if (it.platforms?.windows) plats.push('PC');
    if (it.platforms?.mac) plats.push('Mac');
    if (it.platforms?.linux) plats.push('Linux');
    return {
      title: it.name || '',
      platform: plats.join(' · ') || 'PC',
      cover: it.id
        ? `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${it.id}/capsule_616x353.jpg`
        : (it.tiny_image ? it.tiny_image.replace('capsule_231x87', 'capsule_616x353') : ''),
    };
  }).filter((r) => r.title);

  let source = 'Steam';
  if (results.length === 0) {
    const wikiUrl = 'https://en.wikipedia.org/w/api.php?action=query&format=json&generator=search&gsrlimit=8' +
      `&gsrsearch=${encodeURIComponent(`${q} video game`)}&prop=pageimages&piprop=thumbnail&pithumbsize=400`;
    const wd = await getJson(wikiUrl);
    const pages = Object.values(wd.query?.pages || {}).sort((a, b) => a.index - b.index);
    results = pages.map((p) => ({
      title: p.title.replace(/\s*\(.*?\)\s*$/, ''),
      platform: 'PC',
      cover: (p.thumbnail && p.thumbnail.source) || '',
    }));
    source = 'Wikipedia';
  }

  const data = {source, results};
  if (gamesCache.size > 200) gamesCache.clear();
  gamesCache.set(key, {at: Date.now(), data});
  return data;
}

/* ---------------- routes ---------------- */

export async function handle({method, url, headers = {}, body, ip = 'unknown'}) {
  const u = new URL(url, 'http://local');
  const p = u.pathname.replace(/\/+$/, '');
  const json = (status, data) => ({status, body: data});
  try {
    if (method === 'GET' && p === '/api/content') return json(200, await getStore().getAll());

    if (method === 'GET' && p === '/api/leaderboard') return json(200, {top: await getStore().topScores(10)});

    if (method === 'POST' && p === '/api/score') {
      const name = body && typeof body.name === 'string' ? body.name : '';
      if (!/^[a-z]{2,16}$/.test(name)) throw new HttpError(400, 'Use 2 to 16 small letters, no numbers.');
      scoreBrake(ip);
      const g = replay(body.seed, body.moves);
      if (!g || !g.over) throw new HttpError(400, 'That game could not be verified.');
      if (g.score < 1) return json(200, {score: 0, top: await getStore().topScores(10)});
      return json(200, {score: g.score, top: await getStore().submitScore(name, g.score, 10)});
    }

    if (method === 'GET' && p === '/api/visitors') return json(200, {count: await getStore().countVisitors()});

    if (method === 'POST' && p === '/api/visit') {
      const id = body && typeof body.id === 'string' ? body.id : '';
      if (!/^[A-Za-z0-9-]{16,64}$/.test(id)) throw new HttpError(400, 'Bad visitor id.');
      visitBrake(ip);
      // unique means a different IP address; only a salted hash of it is stored, never the address itself
      const key = process.env.ADMIN_SESSION_SECRET || '';
      // fail closed: without a strong secret an IP hash could be reversed (there are only ~4 billion IPv4 addresses), so don't store one
      if (key.length < 16) return json(200, {count: await getStore().countVisitors()});
      const h = crypto.createHmac('sha256', key).update(`ip:${ip}`).digest('hex').slice(0, 32);
      return json(200, {count: await getStore().addVisitor(h)});
    }

    if (method === 'POST' && p === '/api/login') {
      await brake(ip);
      const pw = body && typeof body.password === 'string' ? body.password : '';
      if (!pw || pw.length > 200 || !verifyPassword(pw)) {
        await new Promise((r) => setTimeout(r, 800)); // slows guessing down
        throw new HttpError(401, 'Wrong password.');
      }
      return json(200, {token: signToken(), expiresInHours: TOKEN_TTL_MS / 3600000, storage: getStore().kind, tmdb: Boolean(process.env.TMDB_API_KEY)});
    }

    if (p === '/api/session' && method === 'GET') { checkToken(headers); return json(200, {ok: true}); }

    // images uploaded from the admin: kept in the store, served publicly with a standard .webp path and cached for good
    if (method === 'POST' && p === '/api/upload') {
      checkToken(headers);
      const data = body && typeof body.data === 'string' ? body.data : '';
      const mm = data.match(/^data:((?:image\/(?:jpeg|png|webp))|application\/pdf);base64,([A-Za-z0-9+/=]+)$/);
      const pdf = Boolean(mm) && mm[1] === 'application/pdf';
      if (!mm || data.length > (pdf ? 960 : 900) * 1024) throw new HttpError(400, pdf ? 'A PDF must be under about 700 KB. Compress it, or paste a link instead.' : 'Use a JPEG, PNG or WebP image under about 650 KB after resizing.');
      const rawName = body && typeof body.name === 'string' ? body.name : '';
      const base = rawName.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'img';
      const suffix = crypto.randomBytes(4).toString('hex');
      const ext = pdf ? 'pdf' : mm[1] === 'image/webp' ? 'webp' : mm[1] === 'image/png' ? 'png' : 'jpg';
      const id = `${base}-${suffix}.${ext}`;
      await getStore().putImage(id, data);
      return json(200, {url: `/api/img/${id}`});
    }
    const im = p.match(/^\/api\/img\/([a-f0-9]{24}|[a-z0-9][a-z0-9-]{0,60}\.(?:webp|png|jpg|pdf))$/);
    if (method === 'GET' && im) {
      const data = await getStore().getImage(im[1]);
      const mm = data && data.match(/^data:((?:image\/[a-z]+)|application\/pdf);base64,(.+)$/);
      if (!mm) throw new HttpError(404, 'Not found.');
      return {status: 200, raw: Buffer.from(mm[2], 'base64'), headers: {'Content-Type': mm[1], 'Cache-Control': 'public, max-age=31536000, immutable', ...(mm[1] === 'application/pdf' ? {'Content-Disposition': 'inline'} : {})}};
    }

    const m = p.match(/^\/api\/content\/([a-z]+)$/);
    if (m && method === 'PUT') {
      checkToken(headers);
      if (!COLLECTIONS[m[1]]) throw new HttpError(404, 'Unknown collection.');
      const value = validate(m[1], body && body.value);
      await getStore().set(m[1], value);
      return json(200, {ok: true, value});
    }
    if (m && method === 'DELETE') {
      checkToken(headers);
      if (!COLLECTIONS[m[1]]) throw new HttpError(404, 'Unknown collection.');
      await getStore().del(m[1]);
      return json(200, {ok: true});
    }

    if (method === 'GET' && p === '/api/search') { checkToken(headers); return json(200, await search(u.searchParams.get('type'), u.searchParams.get('q'))); }
    if (method === 'GET' && p === '/api/music') { checkToken(headers); return json(200, await music(u.searchParams.get('type'), u.searchParams.get('q'))); }
    if (method === 'GET' && p === '/api/geocode') { checkToken(headers); return json(200, await geocode(u.searchParams.get('q'))); }
    if (method === 'GET' && p === '/api/games') { checkToken(headers); return json(200, await gamesSearch(u.searchParams.get('q'))); }
    if (method === 'GET' && p === '/api/letterboxd') { checkToken(headers); return json(200, await letterboxd(u.searchParams.get('user'))); }
    if (method === 'GET' && p === '/api/spotify/config') { checkToken(headers); return json(200, {configured: Boolean(process.env.SPOTIFY_CLIENT_ID), clientId: process.env.SPOTIFY_CLIENT_ID || ''}); }
    if (method === 'POST' && p === '/api/spotify/exchange') { checkToken(headers); return json(200, await spotifyExchange(body)); }
    if (method === 'GET' && p === '/api/spotify/liked') { checkToken(headers); return json(200, await spotifyLiked(headers['x-spotify-token'])); }
    if (method === 'GET' && p === '/api/spotify/playlist') { checkToken(headers); return json(200, await spotifyPlaylist(u.searchParams.get('url'))); }

    throw new HttpError(404, 'Not found.');
  } catch (err) {
    if (err instanceof HttpError) return json(err.status, {error: err.message});
    console.error('[api]', err && err.message);
    // a read-only disk (Vercel) means no database is connected: say so instead of a vague error
    if (err && (err.code === 'ENOENT' || err.code === 'EROFS' || err.code === 'EACCES') && /mkdir|open|rename/.test(err.message || '')) return json(503, {error: 'Saving is not available: connect an Upstash Redis or Vercel KV database to this project (Vercel > Storage), then redeploy.'});
    return json(500, {error: 'Something went wrong on the server.'});
  }
}
