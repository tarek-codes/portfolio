import {DARK, LIGHT} from './palette';

/** The colours of one theme in one mode. */
export type Palette = {bg: string; surface: string; muted: string; border: string; ink: string; ink2: string; accent: string; onAccent: string};

export type VibeId = 'classic' | 'terminal' | 'paper' | 'synthwave' | 'forest' | 'brutalist' | 'freeze' | 'win95';

export type Vibe = {
  id: VibeId;
  name: string;
  blurb: string;
  light: Palette;
  dark: Palette;
  /** font stacks; classic keeps the default theme fonts */
  fonts?: {heading: string; body: string; code?: string};
  /** corner roundness for buttons, cards and containers (Astryx radius tokens) */
  radius?: {element: string; container: string; inner: string};
  /** loads the font files on demand, so only the theme in use costs anything */
  loadFonts?: () => Promise<unknown>;
};

export const VIBES: Vibe[] = [
  {
    id: 'classic',
    name: 'Classic',
    blurb: 'Minimal black and white. Content first.',
    light: {...LIGHT, accent: LIGHT.ink, onAccent: LIGHT.bg},
    dark: {...DARK, accent: DARK.ink, onAccent: DARK.bg},
  },
  {
    id: 'terminal',
    name: 'Terminal',
    blurb: 'A developer-tool look: mono headings, soft green accent.',
    light: {bg: '#f6f8f5', surface: '#eef2ec', muted: '#e4eae1', border: '#cdd6ca', ink: '#15201a', ink2: '#52635a', accent: '#146c37', onAccent: '#ffffff'},
    dark: {bg: '#0b0f0c', surface: '#111814', muted: '#151d18', border: '#243228', ink: '#dbe6dd', ink2: '#93a89a', accent: '#4ade80', onAccent: '#052e16'},
    fonts: {heading: "'JetBrains Mono Variable', ui-monospace, monospace", body: "'Inter Variable', system-ui, sans-serif", code: "'JetBrains Mono Variable', ui-monospace, monospace"},
    radius: {element: '6px', container: '10px', inner: '6px'},
    loadFonts: () => Promise.all([import('@fontsource-variable/jetbrains-mono'), import('@fontsource-variable/inter')]),
  },
  {
    id: 'paper',
    name: 'Paper',
    blurb: 'Editorial: warm paper, serif type, quiet ink.',
    light: {bg: '#faf6ee', surface: '#f3ecdd', muted: '#ebe1cc', border: '#ded2b8', ink: '#231b12', ink2: '#64564a', accent: '#a1341f', onAccent: '#fffaf0'},
    dark: {bg: '#16130f', surface: '#201c17', muted: '#1a1712', border: '#3a3329', ink: '#ede4d2', ink2: '#a99d89', accent: '#e39368', onAccent: '#16130f'},
    fonts: {heading: "'Fraunces Variable', Georgia, serif", body: "'Newsreader Variable', Georgia, serif"},
    radius: {element: '4px', container: '6px', inner: '3px'},
    loadFonts: () => Promise.all([import('@fontsource-variable/fraunces'), import('@fontsource-variable/newsreader')]),
  },
  {
    id: 'synthwave',
    name: 'Neon',
    blurb: 'Midnight violet with a soft glow and gradient accents.',
    light: {bg: '#faf9ff', surface: '#f1effb', muted: '#e8e5f7', border: '#d7d2ee', ink: '#1a1730', ink2: '#575380', accent: '#6240e8', onAccent: '#ffffff'},
    dark: {bg: '#0c0b14', surface: '#14131f', muted: '#110f1b', border: '#2a2740', ink: '#eeecf9', ink2: '#a29fc4', accent: '#a78bfa', onAccent: '#140a35'},
    fonts: {heading: "'Space Grotesk Variable', system-ui, sans-serif", body: "'Inter Variable', system-ui, sans-serif"},
    radius: {element: '10px', container: '16px', inner: '8px'},
    loadFonts: () => Promise.all([import('@fontsource-variable/space-grotesk'), import('@fontsource-variable/inter')]),
  },
  {
    id: 'forest',
    name: 'Forest',
    blurb: 'Calm botanical greens, round shapes, a gentle serif.',
    light: {bg: '#f5f4ea', surface: '#eaeedd', muted: '#e0e7cf', border: '#cad5b1', ink: '#1b3326', ink2: '#4b6855', accent: '#25704a', onAccent: '#ffffff'},
    dark: {bg: '#0f1a14', surface: '#16251c', muted: '#122018', border: '#28443a', ink: '#e7f1e1', ink2: '#9bb9a3', accent: '#7bd89a', onAccent: '#08170e'},
    fonts: {heading: "'Lora Variable', Georgia, serif", body: "'Nunito Variable', system-ui, sans-serif"},
    radius: {element: '999px', container: '22px', inner: '14px'},
    loadFonts: () => Promise.all([import('@fontsource-variable/lora'), import('@fontsource-variable/nunito')]),
  },
  {
    id: 'brutalist',
    name: 'Brutalist',
    blurb: 'Neo-brutalist: bold yellow, hard borders and shadows.',
    light: {bg: '#ffe600', surface: '#ffffff', muted: '#fff3a0', border: '#000000', ink: '#000000', ink2: '#262626', accent: '#d32f00', onAccent: '#ffffff'},
    dark: {bg: '#0a0a0a', surface: '#171717', muted: '#111111', border: '#ffe600', ink: '#ffffff', ink2: '#d4d4d4', accent: '#ffe600', onAccent: '#000000'},
    fonts: {heading: "'Archivo Black', 'Archivo Variable', system-ui, sans-serif", body: "'Archivo Variable', system-ui, sans-serif"},
    radius: {element: '0px', container: '0px', inner: '0px'},
    loadFonts: () => Promise.all([import('@fontsource/archivo-black'), import('@fontsource-variable/archivo')]),
  },
  {
    id: 'freeze',
    name: 'Freeze',
    blurb: 'Frozen solid: falling snow, hanging icicles and frosted ice.',
    light: {bg: '#eaf5fc', surface: '#f7fcff', muted: '#dceefa', border: '#90c8e8', ink: '#0a2238', ink2: '#3c6382', accent: '#0284c7', onAccent: '#ffffff'},
    dark: {bg: '#06121e', surface: '#0c1f32', muted: '#122a42', border: '#2a587a', ink: '#e8f6ff', ink2: '#8ec0de', accent: '#7dd3fc', onAccent: '#06192b'},
    fonts: {heading: "'Space Grotesk Variable', system-ui, sans-serif", body: "'Inter Variable', system-ui, sans-serif"},
    radius: {element: '10px', container: '14px', inner: '8px'},
    loadFonts: () => Promise.all([import('@fontsource-variable/space-grotesk'), import('@fontsource-variable/inter')]),
  },
  {
    id: 'win95',
    name: 'Windows 95',
    blurb: 'Retro 95 desktop: beveled 3D borders, classic navy & silver.',
    light: {bg: '#d4d0c8', surface: '#c0c0c0', muted: '#dfdfdf', border: '#808080', ink: '#000000', ink2: '#222222', accent: '#000080', onAccent: '#ffffff'},
    dark: {bg: '#003838', surface: '#1e2126', muted: '#2a2e35', border: '#6b7280', ink: '#f3f4f6', ink2: '#cbd5e1', accent: '#3b82f6', onAccent: '#ffffff'},
    fonts: {heading: "'JetBrains Mono Variable', Tahoma, system-ui, sans-serif", body: "'Inter Variable', Tahoma, system-ui, sans-serif"},
    radius: {element: '0px', container: '0px', inner: '0px'},
    loadFonts: () => Promise.all([import('@fontsource-variable/jetbrains-mono'), import('@fontsource-variable/inter')]),
  },
];

export const vibeById = (id: string): Vibe => VIBES.find((v) => v.id === id) ?? VIBES[0];
