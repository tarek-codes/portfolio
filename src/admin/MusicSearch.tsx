import {useEffect, useRef, useState} from 'react';
import {api} from './api';

export type MusicKind = 'artist' | 'track' | 'album' | 'genre';
type Hit = {title: string; subtitle: string; artist: string; image: string; link: string};
type Found = {source: string; results: Hit[]};
type Item = Record<string, unknown>;

/** Which search each music collection uses, and what to store for a pick. */
export const MUSIC: Record<string, {kind: MusicKind; noun: string; hint: string}> = {
  favartists: {kind: 'artist', noun: 'artist', hint: 'e.g. Arijit Singh'},
  favgenres: {kind: 'genre', noun: 'genre', hint: 'Filter the genres, e.g. rock'},
  favsongs: {kind: 'track', noun: 'song', hint: 'e.g. Blinding Lights'},
  listened: {kind: 'track', noun: 'song', hint: 'e.g. Blinding Lights'},
  nowplaying: {kind: 'track', noun: 'song', hint: 'e.g. Blinding Lights'},
  favalbums: {kind: 'album', noun: 'album', hint: 'e.g. A Rush of Blood to the Head'},
};

/** The tabs of the single "Music" entry in the admin sidebar. */
export const MUSIC_TABS = [
  {name: 'favartists', label: 'Artists'},
  {name: 'favgenres', label: 'Genres'},
  {name: 'favsongs', label: 'Favourite songs'},
  {name: 'favalbums', label: 'Favourite albums'},
  {name: 'nowplaying', label: 'Currently listening'},
  {name: 'listened', label: 'Listened to'},
];

const toItem = (kind: MusicKind, h: Hit): Item =>
  kind === 'artist' ? {name: h.title, image: h.image, link: h.link}
  : kind === 'genre' ? {name: h.title, image: h.image}
  : {title: h.title, artist: h.artist, image: h.image, link: h.link}; // songs and albums

const same = (kind: MusicKind, it: Item, h: Hit) => {
  const low = (v: unknown) => String(v ?? '').toLowerCase();
  return kind === 'track' || kind === 'album' ? low(it.title) === h.title.toLowerCase() && low(it.artist) === h.artist.toLowerCase() : low(it.name) === h.title.toLowerCase();
};

/** Search Deezer (free, no key) for artists, songs or genres and add the picks to the list. */
export default function MusicSearch({name, items, onAdd}: {name: string; items: Item[]; onAdd: (adds: Item[]) => Promise<void>}) {
  const {kind, noun, hint} = MUSIC[name];
  const [q, setQ] = useState('');
  const [found, setFound] = useState<Found | null>(null);
  const [searching, setSearching] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const reqId = useRef(0);

  // Search as you type (genres list straight away, since there are only a few); ignore answers that arrive late.
  useEffect(() => {
    const term = q.trim();
    const id = ++reqId.current;
    if (kind !== 'genre' && term.length < 2) { setFound(null); setErr(''); setSearching(false); return; }
    setSearching(true);
    const t = setTimeout(async () => {
      try {
        const r = await api<Found>(`/api/music?type=${kind}&q=${encodeURIComponent(term)}`);
        if (id === reqId.current) { setFound(r); setErr(''); }
      } catch (e) {
        if (id === reqId.current) { setErr((e as Error).message); setFound(null); }
      } finally {
        if (id === reqId.current) setSearching(false);
      }
    }, kind === 'genre' ? 0 : 350);
    return () => clearTimeout(t);
  }, [q, kind]);

  const fresh = (h: Hit) => !items.some((it) => same(kind, it, h));
  const add = async (h: Hit) => { setBusy(true); try { await onAdd([toItem(kind, h)]); } catch (e) { setErr((e as Error).message); } finally { setBusy(false); } };

  return (
    <section className="adm-panel" aria-label={`Find ${noun}s`}>
      <div className="adm-searchbar">
        <input className="adm-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={kind === 'genre' ? hint : `Search for ${noun === 'song' ? 'a song' : noun === 'album' ? 'an album' : 'an artist'}, ${hint}`} aria-label={`Search ${noun}s`} autoFocus />
      </div>
      <p className="adm-help" aria-live="polite">{searching ? 'Searching…' : kind === 'genre' ? 'Pick from the genres below, or add your own manually.' : 'Results appear as you type, from Deezer.'}</p>
      {err && <p role="alert" className="adm-error">{err}</p>}
      {found && (
        <>
          <div className="adm-found-head"><span>{found.results.length} result{found.results.length === 1 ? '' : 's'} · via {found.source}</span></div>
          {found.results.length === 0 && <p className="adm-help">Nothing found. Try another spelling{kind === 'genre' ? ', or add it manually' : ''}.</p>}
          <ul className="adm-results">
            {found.results.map((h, i) => (
              <li key={`${h.title}-${h.artist}-${i}`} className="adm-hit">
                {h.image ? <img className="adm-sq" src={h.image} alt="" loading="lazy" referrerPolicy="no-referrer" /> : <div className="adm-noposter adm-sq" aria-hidden="true">{h.title.slice(0, 1)}</div>}
                <div className="adm-hit-body">
                  <strong>{h.title}</strong>{h.artist && <span className="adm-muted"> · {h.artist}</span>}
                  {h.subtitle && <p className="adm-muted">{h.subtitle}</p>}
                </div>
                {fresh(h)
                  ? <button className="adm-btn adm-secondary" onClick={() => void add(h)} disabled={busy}>Add</button>
                  : <span className="adm-muted">Added ✓</span>}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
