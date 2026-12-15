import {useSyncExternalStore} from 'react';
import * as C from './content';
import {COLLECTIONS} from './schema';

/*
 * Content starts as the built-in defaults in content.ts. Edits made in /admin are stored on the server and loaded
 * on top of them: each collection is replaced IN PLACE (so every component keeps reading the same exports), then
 * subscribers are told to re-render.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const targets: Record<string, any> = {
  profile: C.profile, about: C.about, experience: C.experience, education: C.education, projects: C.projects,
  skills: C.skills, achievements: C.achievements, travel: C.travel, watched: C.watched, playlists: C.playlists, favartists: C.favartists, favgenres: C.favgenres, favsongs: C.favsongs, listened: C.listened, nowplaying: C.nowplaying, favalbums: C.favalbums, games: C.games, photos: C.photos, writing: C.writing, learning: C.learning, memes: C.memes, setup: C.setup,
};

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));
const defaults: Record<string, unknown> = Object.fromEntries(Object.entries(targets).map(([k, v]) => [k, clone(v)]));

let version = 0;
const listeners = new Set<() => void>();
const bump = () => { version++; listeners.forEach((l) => l()); };
export const useContentVersion = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => version);

/** A deep copy of a collection as the site currently shows it. */
export const getCollection = (name: string) => clone(targets[name]);

export function applyCollection(name: string, value: unknown, notify = true) {
  const t = targets[name];
  if (!t) return;
  if (Array.isArray(t)) t.splice(0, t.length, ...(value as unknown[]));
  else {
    const v = value as Record<string, unknown>;
    // a field the saved copy never had (added to the site after the last save) keeps its built-in default
    const d = defaults[name] as Record<string, unknown>;
    for (const f of COLLECTIONS[name].fields) t[f.key] = v[f.key] ?? d[f.key] ?? (f.type === 'strings' || f.type === 'list' ? [] : '');
  }
  if (notify) bump();
}

export const resetCollection = (name: string) => applyCollection(name, clone(defaults[name]));

/** Loads the saved edits. Resolves true when the server answered; false when offline or on static hosting. */
export async function loadRemoteContent(timeoutMs = 800) {
  try {
    const r = await fetch('/api/content', {signal: AbortSignal.timeout(timeoutMs), cache: 'no-store'});
    if (!r.ok) return false;
    const {collections} = (await r.json()) as {collections?: Record<string, unknown>};
    for (const [name, value] of Object.entries(collections || {})) applyCollection(name, value, false);
    bump();
    return true;
  } catch { /* offline or no backend (static hosting): the built-in content is used */ return false; }
}

/** Re-reads one collection from the server (throws if it cannot), so an edit never builds on a stale copy. */
export async function refreshCollection(name: string) {
  const r = await fetch('/api/content', {signal: AbortSignal.timeout(15000), cache: 'no-store'});
  if (!r.ok) throw new Error('Could not load your saved content. Nothing was changed.');
  const {collections} = (await r.json()) as {collections?: Record<string, unknown>};
  const v = collections?.[name];
  applyCollection(name, v === undefined ? clone(defaults[name]) : v);
  return getCollection(name);
}
