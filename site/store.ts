// Everything the site keeps lives in this browser's localStorage, under
// versioned keys. Every read is validated and falls back to defaults, and
// every access is wrapped: private windows, full disks and blocked storage
// throw, and the page must work without storage at all.

import { dark, light } from 'hacker-ui';
import { useSyncExternalStore } from 'react';

/** index.html reads the same key before first paint; keep the two in step. */
export const PREFS_KEY = 'hacker-ui:prefs:v2';
export const DRAFT_KEY = 'hacker-ui:draft:v1';
export const INVITES_KEY = 'hacker-ui:invites:v1';
/** Keys of earlier versions, removed on reset. */
const STALE_KEYS = ['hacker-ui:theme'];

export function readJson(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? undefined : JSON.parse(raw);
  } catch {
    return undefined;
  }
}

/** Whether this browser lets the page keep anything. */
export function canStore() {
  try {
    const probe = 'hacker-ui:probe';
    localStorage.setItem(probe, '1');
    localStorage.removeItem(probe);
    return true;
  } catch {
    return false;
  }
}

/** Whether the write landed. Without storage a choice lasts until the page closes. */
export function writeJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/** Whether the removal landed. */
export function remove(key: string) {
  try {
    localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

/**
 * Runs `work` while no other tab of this site runs work under the same
 * name, where the browser has Web Locks; elsewhere it just runs it. The
 * lock is held a moment after the work, so its writes reach the other tabs
 * before they read.
 */
export async function exclusive<T>(name: string, work: () => T): Promise<T> {
  const locks = typeof navigator !== 'undefined' ? navigator.locks : undefined;
  if (!locks) return work();
  return locks.request(name, async () => {
    const result = work();
    await new Promise((resolve) => setTimeout(resolve, 40));
    return result;
  });
}



const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** One of `options`, or the first one. */
export const oneOf = <T extends string>(value: unknown, options: readonly T[]): T =>
  options.includes(value as T) ? (value as T) : options[0];

/** A CSS color the browser accepts, short, and with no functions that fetch or reference. */
/**
 * A tint the site accepts: a preset, or an opaque hex color as the picker
 * gives. A see-through tint would put white text on a white button.
 */
export function isTint(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  return presets.some(({ color }) => color === value) || /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(value);
}

// ---------------------------------------------------------------- presets

export const presets: { name: string; color: string | null }[] = [
  { name: 'Ink', color: null },
  { name: 'Tomato', color: 'tomato' },
  { name: 'Amber', color: '#ffb000' },
  { name: 'Yellow', color: '#ffff00' },
  { name: 'Jade', color: '#00a36c' },
  { name: 'Cobalt', color: '#0047ab' },
  { name: 'Violet', color: '#7c3aed' },
  { name: 'Pink', color: '#ff3d8b' },
];

export const tintName = (tint: string | null) =>
  presets.find(({ color }) => color === tint)?.name ?? (tint ? tint : 'Ink');

// ------------------------------------------------------------------ prefs

export const schemes = ['system', 'light', 'dark'] as const;
export const sizes = ['md', 'sm', 'lg'] as const;
export const emphases = ['filled', 'outlined', 'ghost'] as const;

export type Prefs = {
  scheme: (typeof schemes)[number];
  /** null is the ink: no tint. */
  tint: string | null;
  size: (typeof sizes)[number];
  emphasis: (typeof emphases)[number];
  striped: boolean;
};

export const defaultPrefs: Prefs = { scheme: 'system', tint: null, size: 'md', emphasis: 'filled', striped: false };

/** Saved prefs, field by field: a stale or malformed field falls back to its default. */
export function parsePrefs(value: unknown): Prefs {
  if (!isObject(value)) return defaultPrefs;
  return {
    scheme: oneOf(value.scheme, schemes),
    tint: isTint(value.tint) ? value.tint : null,
    size: oneOf(value.size, sizes),
    emphasis: oneOf(value.emphasis, emphases),
    striped: value.striped === true,
  };
}

let prefs = typeof window === 'undefined' ? defaultPrefs : parsePrefs(readJson(PREFS_KEY));
const listeners = new Set<() => void>();

/** Puts the scheme and the tint on <html>, so they theme the whole page. */
function apply({ scheme, tint }: Prefs) {
  const html = document.documentElement;
  // The library's scheme classes: the layer and the block that paints it,
  // which the two schemes share.
  const wanted = (scheme === 'dark' ? dark : scheme === 'light' ? light : '').split(' ').filter(Boolean);
  html.classList.remove(...`${dark} ${light}`.split(' ').filter((name) => !wanted.includes(name)));
  html.classList.add(...wanted);
  html.classList.toggle('hui-tint', tint !== null);
  if (tint) html.style.setProperty('--tint', tint);
  else html.style.removeProperty('--tint');
  document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', scheme === 'system' ? 'light dark' : scheme);
}

export function setPrefs(change: Partial<Prefs>) {
  prefs = { ...prefs, ...change };
  apply(prefs);
  writeJson(PREFS_KEY, prefs);
  listeners.forEach((listener) => listener());
}

// Another tab changed the prefs, or reset them: follow it.
if (typeof window !== 'undefined') {
  addEventListener('storage', (event) => {
    if (event.key !== PREFS_KEY && event.key !== null) return;
    prefs = parsePrefs(readJson(PREFS_KEY));
    apply(prefs);
    listeners.forEach((listener) => listener());
  });
}

export function usePrefs() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => prefs,
  );
}

/** Forgets every pref, draft and invite this site saved, and goes back to the defaults. */
export function resetAll() {
  for (const key of [PREFS_KEY, DRAFT_KEY, INVITES_KEY, ...STALE_KEYS]) remove(key);
  prefs = defaultPrefs;
  apply(prefs);
  listeners.forEach((listener) => listener());
}
