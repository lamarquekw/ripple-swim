// Stand-in for `next/navigation` in the artifact build: routes live in the URL hash (#classes, #book-children…),
// because an artifact page can only use a plain #name, not paths.
import { useSyncExternalStore } from 'react';

export const ROUTES = ['home', 'classes', 'timetable', 'prices', 'about', 'faq', 'contact',
  'book', 'book-children', 'book-discount', 'book-pay', 'book-confirmed'] as const;
export type Route = (typeof ROUTES)[number];

const subscribe = (cb: () => void) => { window.addEventListener('hashchange', cb); return () => window.removeEventListener('hashchange', cb); };
export const readHash = () => decodeURIComponent(window.location.hash.slice(1));

/** "#classes-ducks" → { route: 'classes', section: 'ducks' }; "#ducks" → { route: null, section: 'ducks' }. */
export function splitHash(h: string): { route: Route | null; section?: string } {
  if (!h || h === 'home') return { route: 'home' };
  if ((ROUTES as readonly string[]).includes(h)) return { route: h as Route };
  const r = [...ROUTES].sort((a, b) => b.length - a.length).find(x => h.startsWith(`${x}-`));
  return r ? { route: r, section: h.slice(r.length + 1) } : { route: null, section: h };
}

/** Next-style path ("/book/children#x") → hash name ("book-children-x"). */
export function hrefToHash(href: string): string {
  const [p, section] = href.split('#');
  const name = p === '/' || p === '' ? 'home' : p.replace(/^\//, '').replace(/\//g, '-');
  return section ? `${name}-${section}` : name;
}

export const routeToPath = (r: Route) => (r === 'home' ? '/' : `/${r.replace('-', '/')}`);

export function useHash() { return useSyncExternalStore(subscribe, readHash, () => ''); }

export function usePathname() {
  const { route } = splitHash(useHash());
  return routeToPath(route ?? 'home');
}

export function useRouter() {
  return {
    push: (href: string) => { window.location.hash = hrefToHash(href); },
    replace: (href: string) => { window.location.replace(`#${hrefToHash(href)}`); },
    back: () => window.history.back(),
    forward: () => window.history.forward(),
    refresh: () => {},
    prefetch: () => {},
  };
}
