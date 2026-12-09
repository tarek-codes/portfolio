import {defineTheme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral';
import {VIBES, type Vibe} from './themes';

/** One Astryx theme per look: the neutral theme with that look's colours, fonts and corner radius. */
function build(v: Vibe) {
  const {light: L, dark: D} = v;
  const tokens: Record<string, string | [string, string]> = {
    '--color-background-surface': [L.surface, D.surface],
    '--color-background-muted': [L.muted, D.muted],
    // cards (the project slideshow), popovers and carousel buttons use their own tokens, which are pure white by default
    '--color-background-card': [L.surface, v.id === 'classic' ? '#1b1b1b' : D.surface],
    '--color-background-popover': [L.surface, v.id === 'classic' ? '#1b1b1b' : D.surface],
    '--color-background-body': [L.bg, v.id === 'classic' ? '#1b1b1b' : D.bg],
    '--color-text-primary': [L.ink, D.ink],
    '--color-text-secondary': [L.ink2, D.ink2],
    '--color-border-emphasized': [L.border, D.border],
  };
  if (v.id !== 'classic') {
    tokens['--color-accent'] = [L.accent, D.accent];
    tokens['--color-on-accent'] = [L.onAccent, D.onAccent];
    tokens['--color-text-accent'] = [L.accent, D.accent];
    tokens['--color-border'] = [L.border, D.border];
  }
  if (v.fonts) {
    tokens['--font-family-heading'] = v.fonts.heading;
    tokens['--font-family-body'] = v.fonts.body;
    if (v.fonts.code) tokens['--font-family-code'] = v.fonts.code;
  }
  if (v.radius) {
    tokens['--radius-element'] = v.radius.element;
    tokens['--radius-container'] = v.radius.container;
    tokens['--radius-inner'] = v.radius.inner;
  }
  return defineTheme({name: `portfolio-${v.id}`, extends: neutralTheme, tokens});
}

const cache = new Map<string, ReturnType<typeof build>>();
export const themeFor = (v: Vibe) => {
  let t = cache.get(v.id);
  if (!t) cache.set(v.id, (t = build(v)));
  return t;
};

/** The Astryx neutral theme with white light mode and near-black ink (the Classic look). */
export const siteTheme = themeFor(VIBES[0]);
