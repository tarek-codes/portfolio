/**
 * The site's page colours, in one place. Light mode is plain white with neutral greys; dark mode is near-black.
 * Used by: the Astryx theme (src/theme.ts), the <html> background and the --bg/--fg variables (App.tsx),
 * and the theme-change flood (src/theme-rain/engine.ts), which must match the page exactly or it would flash.
 */
export const LIGHT = {
  bg: '#f5f5f7', // soft off-white page to reduce glare and separate cards
  surface: '#ffffff', // crisp white cards and raised surfaces
  muted: '#eceef1', // chips, subtle fills
  border: '#cbd0d6',
  ink: '#141518', // deep charcoal main text (~16.8:1 on page, avoids harsh pure-black halation)
  ink2: '#4a4f57', // clear secondary text (~7.6:1 on page, strong hierarchy)
};
export const DARK = {
  bg: '#121212',
  surface: '#262626',
  muted: '#1b1b1b',
  border: '#525252',
  ink: '#ffffff',
  ink2: '#9e9e9e',
};
