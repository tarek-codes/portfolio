import {useContext, useEffect, useState} from 'react';
import {ThemeControls} from '../theme-controls';
import {Link, useNavigate} from 'react-router-dom';
import {COLLECTIONS, COLLECTION_NAMES, type CollectionDef} from '../schema';
import {applyCollection, getCollection, loadRemoteContent, refreshCollection, resetCollection, useContentVersion} from '../remote';
import type {Game, Watched} from '../content';
import {ApiError, api, getToken, setToken} from './api';
import {FieldsForm} from './Form';
import ProfileForm from './ProfileForm';
import MediaSearch from './MediaSearch';
import MusicSearch, {MUSIC, MUSIC_TABS} from './MusicSearch';
import GameSearch from './GameSearch';
import BulkUpload from './BulkUpload';
import {UserCircleIcon, BriefcaseIcon, AcademicCapIcon, RectangleStackIcon, WrenchScrewdriverIcon, TrophyIcon, MapPinIcon, FilmIcon, PuzzlePieceIcon, LightBulbIcon, ComputerDesktopIcon, PhotoIcon, PencilSquareIcon, MusicalNoteIcon, ArrowTopRightOnSquareIcon, ArrowRightOnRectangleIcon, Cog6ToothIcon, ChevronDoubleLeftIcon, ChevronDoubleRightIcon, EyeIcon, EyeSlashIcon, LockClosedIcon, FaceSmileIcon} from '@heroicons/react/24/outline';
import './admin.css';

type Obj = Record<string, unknown>;
type Icon = typeof UserCircleIcon;

/** the one-line help under each page title */
const BLURB: Record<string, string> = {
  profile: 'Your name, headline, summary, contact details and social links, plus the About me text, photo and interests.',
  experience: 'Jobs and research roles shown in the Experience section, with logos, dates and bullet points.',
  education: 'Schools and degrees shown in the Education section.',
  projects: 'Your projects: details, problem statement, tech stack, screenshots and links. Each has its own page.',
  skills: 'Skill groups and the skills in each.',
  achievements: 'Awards, certificates and other achievements, with images and links.',
  travel: 'Places you have been, with photos and credits, shown on the Travelling page.',
  watched: 'Movies and series you have watched. Search finds posters and details, or import your Letterboxd diary.',
  games: 'Games you play. Search the Steam store to fill in the cover and details.',
  learning: 'What you are learning right now.',
  photos: 'Your photography gallery. Upload one or many photos at once, then give each a title, category and place.',
  memes: 'Memes for the Memes page. Upload one or many images at once, then add a title and an optional caption.',
  writing: 'Posts shown on the Writing page.',
  setup: 'The gear and tools on the My Setup page.',
  favartists: 'Your favourite artists. Search by name to add one with its picture.',
  favgenres: 'Your favourite music genres. Type to find a genre.',
  favsongs: 'Your favourite songs. Search a track, or import a Spotify playlist.',
  listened: 'Songs you have listened to. Search a track, or import a Spotify playlist.',
  favalbums: 'Your favourite albums. Search by title to add one with its cover.',
  nowplaying: 'What you are listening to right now.',
};

/** where each list shows on the public site, for the live preview */
const PREVIEW: Record<string, string> = {
  profile: '/', experience: '/#experience', education: '/#education', projects: '/#projects', skills: '/#skills', achievements: '/#achievements',
  travel: '/interests/travelling', watched: '/interests/watching', games: '/interests/gaming', learning: '/interests/learning',
  photos: '/interests/photography', memes: '/interests/memes', writing: '/interests/writing', setup: '/setup',
  favartists: '/interests/music', favgenres: '/interests/music', favsongs: '/interests/music', listened: '/interests/music', favalbums: '/interests/music', nowplaying: '/interests/music',
};

/** one colour per list, used for its icon and its highlight */
const COLORS: Record<string, string> = {
  profile: '#3b82f6', about: '#06b6d4', experience: '#8b5cf6', education: '#6366f1', projects: '#ec4899', skills: '#f59e0b', achievements: '#eab308',
  travel: '#10b981', watched: '#ef4444', music: '#d946ef', games: '#22c55e', learning: '#f97316', photos: '#0ea5e9', memes: '#eab308', writing: '#14b8a6', setup: '#64748b',
};

/** The side navigation: a heading and an icon for every list. \`music\` stands for the four music lists, which share one entry. */
const NAV: {label: string; items: [string, Icon][]}[] = [
  {label: 'About you', items: [['profile', UserCircleIcon]]},
  {label: 'Career', items: [['experience', BriefcaseIcon], ['education', AcademicCapIcon], ['projects', RectangleStackIcon], ['skills', WrenchScrewdriverIcon], ['achievements', TrophyIcon]]},
  {label: 'Interests', items: [['travel', MapPinIcon], ['watched', FilmIcon], ['music', MusicalNoteIcon], ['games', PuzzlePieceIcon], ['learning', LightBulbIcon], ['photos', PhotoIcon], ['memes', FaceSmileIcon], ['writing', PencilSquareIcon]]},
  {label: 'Site', items: [['setup', ComputerDesktopIcon]]},
];
type Info = {storage: string; tmdb: boolean};

const blankItem = (def: CollectionDef): Obj =>
  Object.fromEntries(def.fields.map((f) => [f.key, f.type === 'strings' || f.type === 'list' ? [] : '']));

export default function AdminPage() {
  const [state, setState] = useState<'checking' | 'out' | 'in' | 'failed'>(getToken() ? 'checking' : 'out');
  const [info, setInfo] = useState<Info>(() => JSON.parse(sessionStorage.getItem('pf-admin-info') || '{"storage":"","tmdb":false}'));

  useEffect(() => {
    document.title = 'Admin · Tarek Alam Bhuiyan';
    if (!getToken()) return;
    // Load the saved content in full before the editor opens: the site's own 0.8s load can time out, and saving
    // from the built-in defaults would wipe what was added before.
    api('/api/session')
      .then(async () => { if (await loadRemoteContent(15000)) setState('in'); else setState('failed'); })
      .catch(() => { setToken(''); setState('out'); });
  }, []);

  const signOut = () => { setToken(''); setState('out'); };

  if (state === 'checking') return <div className="adm-login-page adm-muted">Checking your session…</div>;
  if (state === 'failed') return <div className="adm-login-page adm-muted">Could not load your saved content, so editing is paused to protect it. Reload the page to try again.</div>;
  if (state === 'out') {
    return <Login onDone={(i) => { setInfo(i); sessionStorage.setItem('pf-admin-info', JSON.stringify(i)); setState('checking'); void loadRemoteContent(15000).then((ok) => setState(ok ? 'in' : 'failed')); }} />;
  }
  return <Dashboard info={info} onSignOut={signOut} />;
}

/* ---------------- sign in ---------------- */

function Login({onDone}: {onDone: (info: Info) => void}) {
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const submit = async () => {
    setBusy(true); setErr('');
    try {
      const r = await api<{token: string; storage: string; tmdb: boolean}>('/api/login', {method: 'POST', body: {password: pw}, auth: false});
      setToken(r.token);
      onDone({storage: r.storage, tmdb: r.tmdb});
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); setPw(''); }
  };
  return (
    <div data-lenis-prevent className="adm-login-page">
      <form className="adm-login" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
        <span className="adm-login-mark" aria-hidden="true"><LockClosedIcon /></span>
        <h1>Admin Panel</h1>
        <p className="adm-muted">Sign in to edit your site.</p>
        <label className="adm-label" htmlFor="adm-pw">Password</label>
        <div className="adm-pw">
          <input id="adm-pw" className="adm-input" type={show ? 'text' : 'password'} autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus />
          <button type="button" className="adm-pw-toggle" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show}>
            {show ? <EyeSlashIcon aria-hidden="true" /> : <EyeIcon aria-hidden="true" />}
          </button>
        </div>
        {err && <p role="alert" className="adm-error">{err}</p>}
        <button className="adm-btn adm-login-go" type="submit" disabled={busy || !pw}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <Link className="adm-login-back" to="/">← Back to the site</Link>
      </form>
    </div>
  );
}

/* ---------------- dashboard ---------------- */

function Dashboard({info, onSignOut}: {info: Info; onSignOut: () => void}) {
  const navigate = useNavigate();
  const version = useContentVersion(); // changes after every save, so the preview reloads
  const [preview, setPreview] = useState(() => localStorage.getItem('pf-admin-preview') === '1');
  const [pw, setPw] = useState(() => Number(localStorage.getItem('pf-admin-pw')) || 520);
  const [dragging, setDragging] = useState(false);
  const themeControls = useContext(ThemeControls);
  const [page, setPage] = useState(0);
  const PAGE = 5;
  const setWidth = (w: number) => { const v = Math.round(Math.min(Math.max(w, 320), window.innerWidth * 0.7)); setPw(v); localStorage.setItem('pf-admin-pw', String(v)); };
  const togglePreview = () => setPreview((p) => { localStorage.setItem('pf-admin-preview', p ? '0' : '1'); return !p; });
  const [name, setName] = useState('watched');
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('pf-admin-collapsed') === '1');
  const toggle = () => setCollapsed((c) => { localStorage.setItem('pf-admin-collapsed', c ? '0' : '1'); return !c; });
  const def = COLLECTIONS[name];
  const [editing, setEditing] = useState<number | 'new' | null>(null);
  const [draft, setDraft] = useState<Obj>({});
  const [aboutDraft, setAboutDraft] = useState<Obj>(() => getCollection('about') as Obj); // "About me" is edited on the Profile page
  const [msg, setMsg] = useState<{kind: 'ok' | 'err'; text: string} | null>(null);
  const [busy, setBusy] = useState(false);

  const current = getCollection(name) as Obj[] | Obj;
  const list = (def.kind === 'list' ? current : []) as Obj[];

  const pick = (n: string) => { setPage(0); setName(n); setEditing(null); setMsg(null); if (COLLECTIONS[n].kind === 'object') setDraft(getCollection(n) as Obj); };
  useEffect(() => { if (def.kind === 'object') setDraft(getCollection(name) as Obj); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  /** Sends the whole collection to the server, then shows it on the site straight away. */
  const save = async (value: unknown, okText = 'Saved. The site is updated.', target = name) => {
    setBusy(true); setMsg(null);
    try {
      const r = await api<{value: unknown}>(`/api/content/${target}`, {method: 'PUT', body: {value}});
      applyCollection(target, r.value);
      setMsg({kind: 'ok', text: okText});
      return true;
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) { onSignOut(); return false; }
      setMsg({kind: 'err', text: (e as Error).message});
      return false;
    } finally { setBusy(false); }
  };

  const pages = Math.max(1, Math.ceil(list.length / PAGE));
  const cur = Math.min(page, pages - 1); // deleting the last item of a page falls back to the one before
  const titleOf = (it: Obj) => String(it[def.titleKey || def.fields[0].key] ?? '(untitled)');
  const subOf = (it: Obj) => (def.subtitleKey ? String(it[def.subtitleKey] ?? '') : '');

  const saveDraft = async () => {
    const base = editing === 'new' ? await latest().catch(() => null) : list;
    if (!base) { setMsg({kind: 'err', text: 'Could not load your saved content. Nothing was changed.'}); return; }
    const next = editing === 'new' ? [...base, draft] : list.map((x, i) => (i === editing ? draft : x));
    if (await save(next)) setEditing(null);
  };
  const remove = async (i: number) => {
    if (!window.confirm(`Delete "${titleOf(list[i])}"? This cannot be undone.`)) return;
    await save(list.filter((_, k) => k !== i), 'Deleted.');
  };
  const move = async (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];
    await save(next, 'Order saved.');
  };
  const reset = async () => {
    if (!window.confirm(`Reset "${def.label}" to the built-in default? Your edits to it will be removed.`)) return;
    setBusy(true); setMsg(null);
    try {
      await api(`/api/content/${name}`, {method: 'DELETE'});
      resetCollection(name);
      if (def.kind === 'object') setDraft(getCollection(name) as Obj);
      setEditing(null);
      setMsg({kind: 'ok', text: 'Reset to the default.'});
    } catch (e) { setMsg({kind: 'err', text: (e as Error).message}); } finally { setBusy(false); }
  };
  /** The saved list as it is on the server right now (the screen's copy may be stale, e.g. edited in another tab). */
  const latest = async () => (def.kind === 'list' ? ((await refreshCollection(name)) as Obj[]) : []);
  const addMusic = async (adds: Obj[]) => { await save([...(await latest()), ...adds], `Added ${adds.length} to "${def.label}".`); };
  const addMedia = async (adds: Watched[]) => { await save([...(await latest()), ...adds], `Added ${adds.length} to your watched list.`); };
  const addPictures = async (adds: Obj[]) => { await save([...(await latest()), ...adds], `Added ${adds.length} to "${def.label}". Open one to add a caption or details.`); };
  const addGames = async (adds: Game[]) => { await save([...(await latest()), ...adds], `Added ${adds.length} to your games list.`); };

  return (
    <div data-lenis-prevent className={"adm" + (collapsed ? " collapsed" : "") + (preview ? " previewing" : "") + (dragging ? " dragging" : "")} style={{['--pw' as string]: pw + 'px'}}>
      <aside className="adm-side">
        <div className="adm-brand">
          <span className="adm-brand-mark" aria-hidden="true"><Cog6ToothIcon /></span>
          <div><strong>Admin</strong><small>Edit your site</small></div>
          <div className="adm-brand-actions">
            <button className="adm-icon-btn adm-collapse" onClick={toggle} aria-label={collapsed ? "Expand menu" : "Collapse menu"} aria-expanded={!collapsed} title={collapsed ? "Expand menu" : "Collapse menu"}>{collapsed ? <ChevronDoubleRightIcon aria-hidden="true" /> : <ChevronDoubleLeftIcon aria-hidden="true" />}</button>
            <button className="adm-icon-btn" onClick={() => navigate('/')} aria-label="View site" title="View site"><ArrowTopRightOnSquareIcon aria-hidden="true" /></button>
            <button className="adm-icon-btn" onClick={onSignOut} aria-label="Sign out" title="Sign out"><ArrowRightOnRectangleIcon aria-hidden="true" /></button>
          </div>
        </div>
        <nav className="adm-nav" aria-label="Content">
          {NAV.map((g) => (
            <div className="adm-nav-group" key={g.label} style={{flexGrow: g.items.length + 1}}>
              <span className="adm-nav-label">{g.label}</span>
              {g.items.filter(([n]) => n === 'music' || COLLECTIONS[n]).map(([n, Ico]) => {
                const on = n === 'music' ? !!MUSIC[name] : n === name;
                return (
                  <button key={n} style={{['--c' as string]: COLORS[n]}} title={collapsed ? (n === 'music' ? 'Music' : COLLECTIONS[n].label) : undefined} className={on ? 'on' : ''} aria-current={on ? 'page' : undefined} onClick={() => pick(n === 'music' ? MUSIC_TABS[0].name : n)}>
                    <Ico aria-hidden="true" /><span>{n === 'music' ? 'Music' : COLLECTIONS[n].label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      </aside>

      <main className="adm-main">
          <div className="adm-main-head">
            <div>
              <h2>{MUSIC[name] ? 'Music' : def.label}</h2>
              <p className="adm-muted adm-note">{BLURB[name]}</p>
            </div>
            <div className="adm-row-actions">
            <div className="adm-theme" aria-label="Theme">{themeControls}</div>
            <button className={'adm-btn adm-secondary' + (preview ? ' adm-on' : '')} onClick={togglePreview} aria-pressed={preview}><EyeIcon aria-hidden="true" style={{width: 18, height: 18}} /> Preview</button>
            <button className="adm-btn adm-secondary" onClick={() => void reset()} disabled={busy}>{MUSIC[name] ? `Reset ${def.label.toLowerCase()}` : 'Reset to default'}</button>
            </div>
          </div>
          {MUSIC[name] && (
            <div className="adm-tabs" role="tablist" aria-label="Music lists">
              {MUSIC_TABS.map((x) => (
                <button key={x.name} role="tab" aria-selected={x.name === name} className={x.name === name ? 'on' : ''} onClick={() => pick(x.name)}>{x.label}</button>
              ))}
            </div>
          )}
          {msg && <p role={msg.kind === 'err' ? 'alert' : 'status'} className={msg.kind === 'err' ? 'adm-error' : 'adm-ok'}>{msg.text}</p>}

          {def.kind === 'object' ? (
            <>
              {name === 'profile' ? (
                <ProfileForm
                  profile={draft}
                  setProfile={setDraft}
                  about={aboutDraft}
                  setAbout={setAboutDraft}
                  busy={busy}
                  onSaveProfile={(label) => void save(draft, `${label} saved.`, 'profile')}
                  onSaveAbout={(label) => void save(aboutDraft, `${label} saved.`, 'about')}
                />
              ) : (
                <FieldsForm fields={def.fields} value={draft} onChange={setDraft} />
              )}
              <div className="adm-actions"><button className="adm-btn" onClick={() => void (async () => { if (await save(draft)) { if (name === 'profile') await save(aboutDraft, 'Saved. The site is updated.', 'about'); } })()} disabled={busy}>{busy ? 'Saving…' : name === 'profile' ? 'Save all' : 'Save'}</button></div>
            </>
          ) : editing !== null ? (
            <>
              <button className="adm-link" onClick={() => setEditing(null)}>← Back to the list</button>
              <h3>{editing === 'new' ? `New: ${def.label}` : `Edit: ${titleOf(list[editing])}`}</h3>
              <FieldsForm fields={def.fields} value={draft} onChange={setDraft} />
              <div className="adm-actions">
                <button className="adm-btn" onClick={() => void saveDraft()} disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
                <button className="adm-btn adm-secondary" onClick={() => setEditing(null)}>Cancel</button>
              </div>
            </>
          ) : (
            <>
              {name === 'watched' && <MediaSearch items={list as unknown as Watched[]} onAdd={addMedia} />}
              {MUSIC[name] && <MusicSearch key={name} name={name} items={list} onAdd={addMusic} />}
              {(name === 'photos' || name === 'memes') && <BulkUpload kind={name} onAdd={addPictures} />}
              {name === 'games' && <GameSearch items={list as unknown as Game[]} onAdd={addGames} />}
              <div className="adm-actions">
                <button className="adm-btn" onClick={() => { setDraft(blankItem(def)); setEditing('new'); }}>+ Add {def.label.toLowerCase()} manually</button>
              </div>
              {list.length === 0 && <p className="adm-muted">Nothing here yet.</p>}
              <ul className="adm-list">
                {list.slice(cur * PAGE, cur * PAGE + PAGE).map((it, k) => { const i = cur * PAGE + k; return (
                  <li key={i} className="adm-item">
                    {name === 'watched' && (it.poster ? <img className="adm-thumb" src={String(it.poster)} alt="" loading="lazy" referrerPolicy="no-referrer" /> : <div className="adm-thumb adm-noposter" aria-hidden="true">{titleOf(it).slice(0, 1)}</div>)}
                    {MUSIC[name] && (it.image ? <img className="adm-thumb adm-sq" src={String(it.image)} alt="" loading="lazy" referrerPolicy="no-referrer" /> : <div className="adm-thumb adm-sq adm-noposter" aria-hidden="true">{titleOf(it).slice(0, 1)}</div>)}
                    {(name === 'photos' || name === 'memes') && (it.src ? <img className="adm-thumb adm-sq" src={String(it.src)} alt="" loading="lazy" /> : <div className="adm-thumb adm-sq adm-noposter" aria-hidden="true">{titleOf(it).slice(0, 1)}</div>)}
                    {name === 'games' && (it.cover ? <img className="adm-thumb adm-sq" src={String(it.cover)} alt="" loading="lazy" referrerPolicy="no-referrer" /> : <div className="adm-thumb adm-sq adm-noposter" aria-hidden="true">{titleOf(it).slice(0, 1)}</div>)}
                    <div className="adm-item-body">
                      <strong>{titleOf(it)}</strong>
                      {subOf(it) && <span className="adm-muted"> · {subOf(it)}</span>}
                    </div>
                    <div className="adm-row-actions">
                      <button className="adm-mini" aria-label="Move up" onClick={() => void move(i, -1)} disabled={busy || i === 0}>↑</button>
                      <button className="adm-mini" aria-label="Move down" onClick={() => void move(i, 1)} disabled={busy || i === list.length - 1}>↓</button>
                      <button className="adm-btn adm-secondary" onClick={() => { setDraft(JSON.parse(JSON.stringify(it))); setEditing(i); }}>Edit</button>
                      <button className="adm-btn adm-danger" onClick={() => void remove(i)} disabled={busy}>Delete</button>
                    </div>
                  </li>
                )})}
              </ul>
              {list.length > 0 && (
                <nav className="adm-pager" aria-label="Pages">
                  <button className="adm-mini" onClick={() => setPage(cur - 1)} disabled={cur === 0} aria-label="Previous page">←</button>
                  {Array.from({length: pages}, (_, k) => (
                    <button key={k} className={'adm-mini adm-pg' + (k === cur ? ' on' : '')} onClick={() => setPage(k)} aria-current={k === cur ? 'page' : undefined}>{k + 1}</button>
                  ))}
                  <button className="adm-mini" onClick={() => setPage(cur + 1)} disabled={cur === pages - 1} aria-label="Next page">→</button>
                  <span className="adm-muted adm-pg-count">{list.length} item{list.length === 1 ? '' : 's'}</span>
                </nav>
              )}
            </>
          )}
      </main>
      {preview && (
        <aside className="adm-preview" aria-label="Preview of the site">
          <div
            className="adm-resize" role="separator" aria-orientation="vertical" aria-label="Resize the preview" tabIndex={0} title="Drag to resize"
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setDragging(true); }}
            onPointerMove={(e) => { if (dragging) setWidth(window.innerWidth - e.clientX - 10); }}
            onPointerUp={() => setDragging(false)}
            onKeyDown={(e) => { if (e.key === 'ArrowLeft') setWidth(pw + 24); if (e.key === 'ArrowRight') setWidth(pw - 24); }}
          />
          <div className="adm-preview-bar">
            <span>Live preview</span>
            <button className="adm-btn adm-secondary adm-close" onClick={togglePreview}>Close preview</button>
            <a className="adm-newtab" href={PREVIEW[name] || '/'} target="_blank" rel="noreferrer">Open in a new tab</a>
          </div>
          <iframe key={`${name}-${version}`} title="Site preview" src={PREVIEW[name] || '/'} />
        </aside>
      )}
    </div>
  );
}
