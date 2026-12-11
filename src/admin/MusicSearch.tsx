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

const SPOTIFY_TOKEN_KEY = 'pf-spotify-token';
const SPOTIFY_VERIFIER_KEY = 'pf-spotify-verifier';

async function pkceChallenge(verifier: string): Promise<string> {
  const data = new TextEncoder().encode(verifier);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return btoa(String.fromCharCode(...new Uint8Array(digest))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function randomVerifier(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** Search Deezer (free, no key) or link Spotify to import Liked Songs / playlists. */
export default function MusicSearch({name, items, onAdd}: {name: string; items: Item[]; onAdd: (adds: Item[]) => Promise<void>}) {
  const {kind, noun, hint} = MUSIC[name];
  const [tab, setTab] = useState<'search' | 'spotify'>('search');
  const [q, setQ] = useState('');
  const [playlistUrl, setPlaylistUrl] = useState('');
  const [spotifyCfg, setSpotifyCfg] = useState<{configured: boolean; clientId: string}>({configured: false, clientId: ''});
  const [spotifyToken, setSpotifyToken] = useState(() => sessionStorage.getItem(SPOTIFY_TOKEN_KEY) || '');
  const [found, setFound] = useState<Found | null>(null);
  const [searching, setSearching] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const reqId = useRef(0);

  // Reset to search tab when switching to non-track music tabs (artists, genres, albums)
  useEffect(() => {
    if (kind !== 'track' && tab === 'spotify') setTab('search');
  }, [kind, tab]);

  // Check if SPOTIFY_CLIENT_ID is configured & handle OAuth ?code=... callback
  useEffect(() => {
    if (kind !== 'track') return;
    api<{configured: boolean; clientId: string}>('/api/spotify/config').then(setSpotifyCfg).catch(() => {});
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    const state = params.get('state');
    if (code && state === 'pf-spotify') {
      setTab('spotify');
      setSearching(true);
      const codeVerifier = sessionStorage.getItem(SPOTIFY_VERIFIER_KEY) || '';
      const redirectUri = `${window.location.origin}/admin`;
      window.history.replaceState({}, '', window.location.pathname);
      api<{accessToken: string}>('/api/spotify/exchange', {method: 'POST', body: {code, redirectUri, codeVerifier}})
        .then(async ({accessToken}) => {
          sessionStorage.setItem(SPOTIFY_TOKEN_KEY, accessToken);
          setSpotifyToken(accessToken);
          const liked = await api<Found>('/api/spotify/liked', {headers: {'x-spotify-token': accessToken}});
          setFound(liked);
          setErr('');
        })
        .catch((e) => setErr((e as Error).message))
        .finally(() => setSearching(false));
    }
  }, [kind]);

  // Search as you type (genres list straight away, since there are only a few); ignore answers that arrive late.
  useEffect(() => {
    if (tab !== 'search') return;
    const term = q.trim();
    const id = ++reqId.current;
    if (term.length < (kind === 'genre' ? 1 : 2)) { setFound(null); setErr(''); setSearching(false); return; }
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
  }, [q, kind, tab]);

  const connectSpotify = async () => {
    if (!spotifyCfg.clientId) return;
    const verifier = randomVerifier();
    sessionStorage.setItem(SPOTIFY_VERIFIER_KEY, verifier);
    const challenge = await pkceChallenge(verifier);
    const params = new URLSearchParams({
      client_id: spotifyCfg.clientId,
      response_type: 'code',
      redirect_uri: `${window.location.origin}/admin`,
      scope: 'user-library-read',
      state: 'pf-spotify',
      code_challenge_method: 'S256',
      code_challenge: challenge,
    });
    window.location.href = `https://accounts.spotify.com/authorize?${params.toString()}`;
  };

  const loadLiked = async () => {
    if (!spotifyToken) return;
    setSearching(true); setErr(''); setFound(null);
    try {
      setFound(await api<Found>('/api/spotify/liked', {headers: {'x-spotify-token': spotifyToken}}));
    } catch (e) {
      setErr((e as Error).message);
      if ((e as {status?: number}).status === 401) {
        sessionStorage.removeItem(SPOTIFY_TOKEN_KEY);
        setSpotifyToken('');
      }
    } finally { setSearching(false); }
  };

  const loadPlaylist = async () => {
    setSearching(true); setErr(''); setFound(null);
    try {
      setFound(await api<Found>(`/api/spotify/playlist?url=${encodeURIComponent(playlistUrl.trim())}`));
    } catch (e) { setErr((e as Error).message); } finally { setSearching(false); }
  };

  const fresh = (h: Hit) => !items.some((it) => same(kind, it, h));
  const add = async (h: Hit) => { setBusy(true); try { await onAdd([toItem(kind, h)]); } catch (e) { setErr((e as Error).message); } finally { setBusy(false); } };
  const addAll = async () => {
    const adds = (found?.results || []).filter(fresh).map((h) => toItem(kind, h));
    if (!adds.length) return;
    setBusy(true);
    try { await onAdd(adds); } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };

  return (
    <section className="adm-panel" aria-label={`Find ${noun}s`}>
      {kind === 'track' && (
        <div className="adm-tabs" role="tablist">
          <button role="tab" aria-selected={tab === 'search'} className={tab === 'search' ? 'on' : ''} onClick={() => { setTab('search'); setFound(null); setErr(''); }}>Search Deezer</button>
          <button role="tab" aria-selected={tab === 'spotify'} className={tab === 'spotify' ? 'on' : ''} onClick={() => { setTab('spotify'); setFound(null); setErr(''); }}>Import from Spotify</button>
        </div>
      )}

      {tab === 'search' ? (
        <>
          <div className="adm-searchbar">
            <input className="adm-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={kind === 'genre' ? hint : `Search for ${noun === 'song' ? 'a song' : noun === 'album' ? 'an album' : 'an artist'}, ${hint}`} aria-label={`Search ${noun}s`} autoFocus />
          </div>
          <p className="adm-help" aria-live="polite">{searching ? 'Searching…' : kind === 'genre' ? 'Type to filter the genres, or add your own manually.' : 'Results appear as you type, from Deezer.'}</p>
        </>
      ) : (
        <>
          <div className="adm-actions">
            {spotifyCfg.configured ? (
              <>
                <button type="button" className="adm-btn" onClick={() => void (spotifyToken ? loadLiked() : connectSpotify())} disabled={searching}>
                  {searching ? 'Loading…' : spotifyToken ? 'Load Liked Songs' : 'Connect Spotify'}
                </button>
                {spotifyToken && (
                  <button type="button" className="adm-btn adm-secondary" onClick={() => { sessionStorage.removeItem(SPOTIFY_TOKEN_KEY); setSpotifyToken(''); setFound(null); }}>
                    Disconnect
                  </button>
                )}
              </>
            ) : (
              <p className="adm-help">
                To connect your Spotify account for Liked Songs, add <code>SPOTIFY_CLIENT_ID</code> to <code>.env</code> and set Redirect URI to <code>{window.location.origin}/admin</code>.
              </p>
            )}
          </div>
          <form className="adm-searchbar" onSubmit={(e) => { e.preventDefault(); void loadPlaylist(); }}>
            <input className="adm-input" value={playlistUrl} onChange={(e) => setPlaylistUrl(e.target.value)} placeholder="Or paste a public Spotify playlist URL (open.spotify.com/playlist/…)" aria-label="Spotify playlist URL" />
            <button className="adm-btn adm-secondary" type="submit" disabled={searching || !playlistUrl.trim()}>{searching ? 'Loading…' : 'Load playlist'}</button>
          </form>
        </>
      )}

      {err && <p role="alert" className="adm-error">{err}</p>}
      {found && (
        <>
          <div className="adm-found-head">
            <span>{found.results.length} result{found.results.length === 1 ? '' : 's'} · via {found.source}</span>
            {tab === 'spotify' && found.results.some(fresh) && <button className="adm-btn adm-secondary" onClick={() => void addAll()} disabled={busy}>Add all new ({found.results.filter(fresh).length})</button>}
          </div>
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
