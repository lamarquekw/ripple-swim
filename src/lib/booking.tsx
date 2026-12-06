'use client';

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore, type ReactNode } from 'react';
import { spotsLeft } from './data';

export type Child = { id: number; first: string; last: string; dob: string; level: number; group: number | null };
export type Parent = { name: string; email: string; phone: string; emergency: string };
export type Confirmation = { ref: string; total: number; percent: number; discount: number; paidBy: 'card' | 'desk'; cardLast4?: string };

export type BookingState = {
  season: number;
  period: number | null;
  shift: number | null;
  group: number | null;
  children: Child[];
  parent: Parent;
  pay: 'card' | 'desk';
  confirmation: Confirmation | null;
};

const EMPTY_PARENT: Parent = { name: '', email: '', phone: '', emergency: '' };
const INITIAL: BookingState = { season: 2, period: null, shift: null, group: null, children: [], parent: EMPTY_PARENT, pay: 'card', confirmation: null };
const STORAGE_KEY = 'ripple-booking-v1';

/* ---------- a tiny store kept in this browser tab (a busy parent may switch apps mid-booking) ---------- */
let current: BookingState | null = null;
const listeners = new Set<() => void>();

function read(): BookingState {
  if (current) return current;
  try { const saved = sessionStorage.getItem(STORAGE_KEY); current = saved ? { ...INITIAL, ...JSON.parse(saved) } : INITIAL; }
  catch { current = INITIAL; }
  return current!;
}
function write(update: (s: BookingState) => BookingState) {
  const next = update(read());
  if (next === current) return;
  current = next;
  try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* storage blocked: keep in memory */ }
  listeners.forEach(l => l());
}
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const noopSubscribe = () => () => {};

/** If the period/shift change makes the chosen group full, drop it so the parent re-picks. */
const dropFullGroup = (s: BookingState): BookingState =>
  s.group != null && spotsLeft(s.season, s.period, s.shift, s.group) === 0 ? { ...s, group: null } : s;

let nextId = 1;
export const blankChild = (group: number | null): Child => ({ id: Date.now() + nextId++, first: '', last: '', dob: '', level: 0, group });

type Ctx = {
  state: BookingState;
  /** true once we're in the browser and any saved booking has been restored */
  ready: boolean;
  spots: (group: number) => number | null;
  setSeason: (i: number) => void;
  setPeriod: (i: number) => void;
  setShift: (i: number) => void;
  setGroup: (i: number | null) => void;
  setChildCount: (n: number) => void;
  updateChild: (id: number, patch: Partial<Child>) => void;
  removeChild: (id: number) => void;
  setParent: (patch: Partial<Parent>) => void;
  setPay: (p: 'card' | 'desk') => void;
  confirm: (c: Confirmation) => void;
  reset: () => void;
};

const BookingContext = createContext<Ctx | null>(null);

const ACTIONS: Omit<Ctx, 'state' | 'ready' | 'spots'> = {
  setSeason: i => write(s => (s.season === i ? s : { ...s, season: i, period: null, shift: null, group: null })),
  setPeriod: i => write(s => dropFullGroup({ ...s, period: i })),
  setShift: i => write(s => dropFullGroup({ ...s, shift: i })),
  setGroup: i => write(s => ({ ...s, group: i })),
  setChildCount: n => write(s => {
    if (s.children.length === n) return s;
    const list = s.children.slice(0, n);
    while (list.length < n) list.push(blankChild(s.group));
    return { ...s, children: list };
  }),
  updateChild: (id, patch) => write(s => ({ ...s, children: s.children.map(c => (c.id === id ? { ...c, ...patch } : c)) })),
  removeChild: id => write(s => ({ ...s, children: s.children.filter(c => c.id !== id) })),
  setParent: patch => write(s => ({ ...s, parent: { ...s.parent, ...patch } })),
  setPay: p => write(s => ({ ...s, pay: p })),
  confirm: c => write(s => ({ ...s, confirmation: c })),
  // keep the season and the parent's contact details for their next booking
  reset: () => write(s => ({ ...INITIAL, season: s.season, parent: s.parent })),
};

export function BookingProvider({ children }: { children: ReactNode }) {
  // the server (and the first browser render) use INITIAL so the HTML matches; then the saved booking takes over
  const state = useSyncExternalStore(subscribe, read, () => INITIAL);
  const ready = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const spots = useCallback((g: number) => spotsLeft(state.season, state.period, state.shift, g), [state.season, state.period, state.shift]);
  const value = useMemo<Ctx>(() => ({ state, ready, spots, ...ACTIONS }), [state, ready, spots]);
  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error('useBooking must be used inside <BookingProvider>');
  return ctx;
}
