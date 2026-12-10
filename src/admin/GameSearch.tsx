import {useEffect, useRef, useState} from 'react';
import {api} from './api';
import type {Game} from '../content';

type Hit = {title: string; platform: string; cover: string};
type Found = {source: string; results: Hit[]};

const same = (a: Game, b: Hit) => a.title.toLowerCase() === b.title.toLowerCase();

/** Search Steam (free, no key; Wikipedia fallback) for video games and add picks to the list. */
export default function GameSearch({items, onAdd}: {items: Game[]; onAdd: (adds: Game[]) => Promise<void>}) {
  const [q, setQ] = useState('');
  const [found, setFound] = useState<Found | null>(null);
  const [searching, setSearching] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const reqId = useRef(0);

  useEffect(() => {
    const term = q.trim();
    const id = ++reqId.current;
    if (term.length < 2) { setFound(null); setErr(''); setSearching(false); return; }
    setSearching(true);
    const t = setTimeout(async () => {
      try {
        const r = await api<Found>(`/api/games?q=${encodeURIComponent(term)}`);
        if (id === reqId.current) { setFound(r); setErr(''); }
      } catch (e) {
        if (id === reqId.current) { setErr((e as Error).message); setFound(null); }
      } finally {
        if (id === reqId.current) setSearching(false);
      }
    }, 350);
    return () => clearTimeout(t);
  }, [q]);

  const toItem = (h: Hit): Game => ({
    title: h.title,
    platform: h.platform || undefined,
    cover: h.cover || undefined,
  });

  const fresh = (h: Hit) => !items.some((g) => same(g, h));
  const addOne = async (h: Hit) => { setBusy(true); try { await onAdd([toItem(h)]); } catch (e) { setErr((e as Error).message); } finally { setBusy(false); } };

  return (
    <section className="adm-panel" aria-label="Find video games">
      <div className="adm-searchbar">
        <input className="adm-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for a game, e.g. Elden Ring" aria-label="Search games" autoFocus />
      </div>
      <p className="adm-help" aria-live="polite">
        {searching ? 'Searching…' : q.trim().length > 0 && q.trim().length < 2 ? 'Keep typing…' : 'Results appear as you type, from Steam (with Wikipedia fallback).'}
      </p>
      {err && <p role="alert" className="adm-error">{err}</p>}
      {found && (
        <>
          <div className="adm-found-head"><span>{found.results.length} result{found.results.length === 1 ? '' : 's'} · via {found.source}</span></div>
          {found.results.length === 0 && <p className="adm-help">Nothing found. Try another spelling, or add it manually.</p>}
          <ul className="adm-results">
            {found.results.map((h, i) => (
              <li key={`${h.title}-${i}`} className="adm-hit">
                {h.cover ? <img className="adm-sq" src={h.cover} alt="" loading="lazy" referrerPolicy="no-referrer" /> : <div className="adm-noposter adm-sq" aria-hidden="true">{h.title.slice(0, 1)}</div>}
                <div className="adm-hit-body">
                  <strong>{h.title}</strong>{h.platform && <span className="adm-muted"> · {h.platform}</span>}
                </div>
                {fresh(h)
                  ? <button className="adm-btn adm-secondary" onClick={() => void addOne(h)} disabled={busy}>Add</button>
                  : <span className="adm-muted">Added ✓</span>}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
