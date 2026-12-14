import {useEffect, useRef, useState} from 'react';
import {api} from './api';
import {DISTRICTS, unprojectBD} from '../bd-map';

type Hit = {name: string; area: string; label: string; lat: number; lon: number};

export const slug = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const CENTRES = DISTRICTS.map((d) => ({name: d.name, c: unprojectBD(d.cx, d.cy)}));
/** The Bangladesh district whose label point is closest, or '' when the point is outside the country. */
export function nearestDistrict(lat: number, lon: number): string {
  if (lat < 20.5 || lat > 26.7 || lon < 88 || lon > 92.8) return '';
  let best = '', d2 = Infinity;
  for (const {name, c} of CENTRES) {
    const d = (c[0] - lon) ** 2 + (c[1] - lat) ** 2;
    if (d < d2) { d2 = d; best = name; }
  }
  return best;
}

/** Search for a place by name; picking a result fills in its name, area, latitude, longitude and district. */
export default function GeoFinder({onPick}: {onPick: (h: Hit) => void}) {
  const [q, setQ] = useState('');
  const [hits, setHits] = useState<Hit[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const req = useRef(0);

  useEffect(() => {
    const term = q.trim();
    const id = ++req.current;
    if (term.length < 3) { setHits(null); setErr(''); setBusy(false); return; }
    setBusy(true);
    const t = setTimeout(async () => {
      try {
        const r = await api<{results: Hit[]}>(`/api/geocode?q=${encodeURIComponent(term)}`);
        if (id === req.current) { setHits(r.results); setErr(''); }
      } catch (e) { if (id === req.current) { setErr((e as Error).message); setHits(null); } }
      finally { if (id === req.current) setBusy(false); }
    }, 600); // Nominatim asks for gentle use, so wait for a pause in typing
    return () => clearTimeout(t);
  }, [q]);

  return (
    <div className="adm-field adm-geo">
      <label className="adm-label">Find a place (fills the name, coordinates and district for you)</label>
      <input className="adm-input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type a place, e.g. Saint Martin's Island" />
      <span className="adm-help" aria-live="polite">{busy ? 'Searching…' : 'Pick a result below. You can still edit every field.'}</span>
      {err && <span role="alert" className="adm-error">{err}</span>}
      {hits && hits.length === 0 && <span className="adm-help">Nothing found. Try another spelling, or fill it in by hand.</span>}
      {hits && hits.length > 0 && (
        <ul className="adm-results">
          {hits.map((h, i) => (
            <li key={i}>
              <button type="button" className="adm-btn adm-secondary" style={{width: '100%', justifyContent: 'flex-start', textAlign: 'left'}} onClick={() => { onPick(h); setQ(''); setHits(null); }}>
                <span><strong>{h.name}</strong> <span className="adm-muted">{h.area} · {h.lat}, {h.lon}</span></span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
