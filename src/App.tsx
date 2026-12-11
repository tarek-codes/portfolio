import {Suspense, lazy, useCallback, useEffect, useState} from 'react';
import {Bars3Icon, XMarkIcon} from '@heroicons/react/24/outline';
import {flushSync} from 'react-dom';
import {BrowserRouter, Route, Routes, useLocation} from 'react-router-dom';
import {Theme} from '@astryxdesign/core/theme';
import {Layout, LayoutContent} from '@astryxdesign/core/Layout';
import {VStack} from '@astryxdesign/core/VStack';
import {HStack} from '@astryxdesign/core/HStack';
import {Button} from '@astryxdesign/core/Button';
import '../astryx-themes'; // loads the theme's CSS and fonts
import {themeFor} from './theme';
import {vibeById, type VibeId} from './themes';
import {setFloodColors} from './theme-rain/engine';
import ThemePicker from './ThemePicker';
import BinaryRain from './BinaryRain';
import SnowFall from './SnowFall';
import LavaEmbers from './LavaEmbers';
import Win95Taskbar from './Win95Taskbar';
import {ErrorBoundary, NotFound} from './pages/ErrorPage';
import SectionRail from './SectionRail';
import './vibes.css';
import {getLenis, useMotion} from './motion';
import Home from './pages/Home';
import ProjectPage from './pages/ProjectPage';
import Footer from './Footer';
import {PageReady} from './pages/shell';
// the interest pages (and the 190KB Bangladesh map) load only when one of them is opened
const lazyPage = (name: 'TravelPage' | 'MusicPage' | 'WatchingPage' | 'GamingPage' | 'LearningPage' | 'MemesPage') =>
  lazy(() => import('./pages/Interests').then((m) => ({default: m[name]})));
const TravelPage = lazyPage('TravelPage'), MusicPage = lazyPage('MusicPage'), WatchingPage = lazyPage('WatchingPage'),
  GamingPage = lazyPage('GamingPage'), LearningPage = lazyPage('LearningPage'), MemesPage = lazyPage('MemesPage');
import SetupPage from './pages/Setup';
const PhotographyPage = lazy(() => import('./pages/Photography'));
const WritingPage = lazy(() => import('./pages/Writing'));
const WritingPostPage = lazy(() => import('./pages/Writing').then((m) => ({default: m.WritingPostPage})));
import ThemeToggle from './ThemeToggle';
import {ThemeControls} from './theme-controls';
import {toneStyle} from './ui';
import {useContentVersion} from './remote';
const AdminPage = lazy(() => import('./admin/AdminPage')); // loaded only when /admin is opened

const page = {maxWidth: 880, marginInline: 'auto', width: '100%'} as const;

function Shell() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [mode, setMode] = useState<'light' | 'dark'>(
    window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
  );
  const {pathname, hash} = useLocation();
  const [vibeId, setVibeId] = useState<VibeId>(() => {
    try { return vibeById(localStorage.getItem('pf-vibe') ?? '').id; } catch { return 'classic'; }
  });
  const vibe = vibeById(vibeId);
  useEffect(() => {
    const c = mode === 'dark' ? vibe.dark : vibe.light;
    const root = document.documentElement;
    root.dataset.theme = mode;
    root.dataset.vibe = vibe.id;
    root.style.backgroundColor = c.bg;
    const vars: Record<string, string> = {'--bg': c.bg, '--fg': c.ink, '--surface': c.surface, '--muted': c.muted, '--line': c.border, '--ink2': c.ink2, '--accent': c.accent, '--on-accent': c.onAccent,
      // the border of cards and pills: clearly visible in light mode, softer in dark
      '--edge': mode === 'light' ? (vibe.id === 'classic' ? 'rgba(0, 0, 0, 0.34)' : `color-mix(in srgb, ${c.border} 55%, ${c.ink})`) : vibe.id === 'classic' ? 'rgba(128, 128, 128, 0.35)' : c.border};
    for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v);
    setFloodColors(vibe.light.bg, vibe.dark.bg);
  }, [mode, vibe]);
  // Glass: the highlight inside whatever glass the pointer is over
  useEffect(() => {
    if (vibe.id !== 'glass') return;
    const GLASS = '.astryx-card, .orbit-card-shell, .nav-sec a, .nav-sec button, .skill, .astryx-badge, .astryx-token, .sec-pill';
    const move = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>(GLASS);
      if (el) { const r = el.getBoundingClientRect(); el.style.setProperty('--lx', e.clientX - r.left + 'px'); el.style.setProperty('--ly', e.clientY - r.top + 'px'); }
    };
    window.addEventListener('pointermove', move, {passive: true});
    return () => window.removeEventListener('pointermove', move);
  }, [vibe.id]);
  useEffect(() => { void vibe.loadFonts?.(); }, [vibe]); // a saved theme brings its fonts in when the page opens

  /** Picks a look: waits for its fonts, then swaps the whole page with a quick cross-fade. */
  const pickVibe = useCallback(async (id: VibeId) => {
    const next = vibeById(id);
    try { await next.loadFonts?.(); } catch { /* the page still switches, with fallback fonts */ }
    try { localStorage.setItem('pf-vibe', id); } catch { /* private mode: the choice just isn't remembered */ }
    const swap = () => flushSync(() => setVibeId(id));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const doc = document as Document & {startViewTransition?: (cb: () => void) => unknown};
    if (doc.startViewTransition && !reduced) doc.startViewTransition(swap); else swap();
  }, []);
  useContentVersion(); // re-render when edited content arrives
  const isHome = pathname === '/';
  const [pageTick, setPageTick] = useState(0); // bumps when an on-demand page has mounted
  const markReady = useCallback(() => setPageTick((t) => t + 1), []);
  useMotion(`${pathname}:${pageTick}`);

  // Every new page opens at the very top unless a hash target (like /#projects) is requested.
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    const go = () => {
      const lenis = getLenis();
      if (hash) {
        const target = document.querySelector<HTMLElement>(hash);
        if (target) {
          const rect = target.getBoundingClientRect();
          const offset = rect.height < window.innerHeight * 0.82
            ? -Math.max(24, Math.round((window.innerHeight - rect.height) / 2))
            : -32;
          if (lenis) lenis.scrollTo(target, {offset, immediate: true});
          else target.scrollIntoView({behavior: 'instant', block: 'start'});
          return;
        }
      }
      if (lenis) lenis.scrollTo(0, {immediate: true});
      window.scrollTo(0, 0);
    };
    go();
    requestAnimationFrame(go);
  }, [pathname, hash]);

  return (
    <Theme theme={themeFor(vibe)} mode={mode}>
      <Layout
        content={
          <LayoutContent role="main" padding={6} style={{paddingBlock: 'var(--page-pad)'}}>
            <VStack gap={10} style={{...page, maxWidth: isHome ? page.maxWidth : 1120, gap: 'var(--block-gap)'}}>
              {/* the top bar (section links + theme switch) is for the home page only */}
              {isHome && (
                <div className="topbar" style={{display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', gap: 8}}>
                  <div className="topbar-gap">
                    <button type="button" className="topbar-burger" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)}>
                      {menuOpen ? <XMarkIcon width={22} height={22} /> : <Bars3Icon width={22} height={22} />}
                    </button>
                  </div>
                  <HStack className={`topbar-links${menuOpen ? ' is-open' : ''}`} onClick={() => setMenuOpen(false)} gap={2} align="center" wrap="wrap" justify="center">
                    <span className="nav-sec" style={toneStyle('home')}>
                      <Button label="Home" variant="ghost"
                        onClick={() => { const l = getLenis(); if (l) l.scrollTo(0, {immediate: true}); else window.scrollTo(0, 0); }} />
                    </span>
                    <span className="nav-sec" style={toneStyle('about')}><Button label="About" variant="ghost" href="#about" /></span>
                    <span className="nav-sec" style={toneStyle('experience')}><Button label="Experience" variant="ghost" href="#experience" /></span>
                    <span className="nav-sec" style={toneStyle('education')}><Button label="Education" variant="ghost" href="#education" /></span>
                    <span className="nav-sec" style={toneStyle('projects')}><Button label="Projects" variant="ghost" href="#projects" /></span>
                    <span className="nav-sec" style={toneStyle('skills')}><Button label="Skills" variant="ghost" href="#skills" /></span>
                    <span className="nav-sec" style={toneStyle('achievements')}><Button label="Achievements" variant="ghost" href="#achievements" /></span>
                  </HStack>
                  <HStack className="topbar-ctl" justify="end" align="center" gap={2}>
                    <ThemePicker vibe={vibe.id} mode={mode} onPick={pickVibe} />
                    <ThemeToggle mode={mode} onChange={setMode} />
                  </HStack>
                </div>
              )}
              <ThemeControls.Provider value={<><ThemePicker vibe={vibe.id} mode={mode} onPick={pickVibe} /><ThemeToggle mode={mode} onChange={setMode} /></>}>
              <PageReady.Provider value={markReady}>
              <Suspense fallback={null}>
              <ErrorBoundary key={pathname}><Routes>
                <Route path="/" element={<Home />} />
                <Route path="/projects/:slug" element={<ProjectPage />} />
                <Route path="/interests/travelling" element={<TravelPage />} />
                <Route path="/interests/photography" element={<PhotographyPage />} />
                <Route path="/interests/writing" element={<WritingPage />} />
                <Route path="/interests/writing/:slug" element={<WritingPostPage />} />
                <Route path="/interests/music" element={<MusicPage />} />
                <Route path="/interests/watching" element={<WatchingPage />} />
                <Route path="/interests/gaming" element={<GamingPage />} />
                <Route path="/interests/learning" element={<LearningPage />} />
                <Route path="/interests/memes" element={<MemesPage />} />
                <Route path="/setup" element={<SetupPage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="*" element={<NotFound />} />
              </Routes></ErrorBoundary>
              </Suspense>
              </PageReady.Provider>
              </ThemeControls.Provider>
            </VStack>
          </LayoutContent>
        }
      />
      {vibe.id === 'terminal' && <BinaryRain mode={mode} />}
      {vibe.id === 'freeze' && <SnowFall mode={mode} />}
      {vibe.id === 'lava' && <LavaEmbers mode={mode} />}
      {vibe.id === 'win95' && <Win95Taskbar vibe={vibe.id} mode={mode} onPick={pickVibe} onMode={setMode} />}
      <SectionRail pathname={pathname} />
      {isHome && <Footer />}
    </Theme>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Shell />
    </BrowserRouter>
  );
}
