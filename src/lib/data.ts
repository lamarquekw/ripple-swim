// Ripple Swim School — sample data (swap for real data from your booking system).

export type Season = {
  id: string; name: string; year: number; start: string; price: number;
  setting: string; temp: string; booked: number; blurb: string; tag?: string;
};
export type Shift = { id: string; name: string; days: string; time: string; byday: string[]; h: number; m: number };
export type Group = { id: string; name: string; min: number; max: number; level: string; ratio: string; cap: number; extra: number; color: string };
export type Period = { index: number; name: string; start: Date; end: Date; full: boolean };

export const SEASONS: Season[] = [
  { id: 'winter', name: 'Winter', year: 2027, start: '2027-01-02', price: 45, setting: 'Indoor heated pool', temp: '30°C water', booked: 62, blurb: 'A warm indoor pool while it’s cool outside.' },
  { id: 'spring', name: 'Spring', year: 2027, start: '2027-03-27', price: 42, setting: 'Indoor pool', temp: '29°C water', booked: 48, blurb: 'A fresh start, perfect for first-time swimmers.' },
  { id: 'summer', name: 'Summer', year: 2027, start: '2027-06-19', price: 55, setting: 'Outdoor pool + shade', temp: '28°C water', booked: 81, tag: 'Most popular', blurb: 'Outdoor sessions under shade sails, early and late to beat the heat.' },
  { id: 'autumn', name: 'Autumn', year: 2027, start: '2027-09-18', price: 45, setting: 'Indoor pool', temp: '29°C water', booked: 35, blurb: 'Back-to-school rhythm with steady weekly progress.' },
];

export const SHIFTS: Shift[] = [
  { id: 'morning', name: 'Morning', days: 'Fri & Sat', time: '9:00–9:45 am', byday: ['FR', 'SA'], h: 9, m: 0 },
  { id: 'afternoon', name: 'Afternoon', days: 'Sun & Tue', time: '4:00–4:45 pm', byday: ['SU', 'TU'], h: 16, m: 0 },
  { id: 'evening', name: 'Evening', days: 'Mon & Wed', time: '6:30–7:15 pm', byday: ['MO', 'WE'], h: 18, m: 30 },
];

export const GROUPS: Group[] = [
  { id: 'ducks', name: 'Little Ducks', min: 3, max: 5, level: 'Water confidence', ratio: '1 coach : 3', cap: 6, extra: 0, color: '#ffd23f' },
  { id: 'seahorses', name: 'Seahorses', min: 5, max: 7, level: 'Beginner', ratio: '1 coach : 4', cap: 8, extra: 0, color: '#ff8fa3' },
  { id: 'dolphins', name: 'Dolphins', min: 7, max: 10, level: 'Improver', ratio: '1 coach : 6', cap: 8, extra: 0, color: '#4cc9f0' },
  { id: 'sharks', name: 'Sharks', min: 10, max: 14, level: 'Advanced strokes', ratio: '1 coach : 8', cap: 10, extra: 0, color: '#7b8cde' },
  { id: 'squad', name: 'Swim Squad', min: 12, max: 16, level: 'Competitive training', ratio: '1 coach : 10', cap: 10, extra: 10, color: '#ff7a59' },
];

export const LEVELS = ['Never swum', 'Can float with help', 'Swims 10 m', 'Swims 25 m', 'Swims 50 m+'];
export const SESSIONS_PER_BLOCK = 8;
export const MIN_AGE = 3;
export const MAX_AGE = 16;
export const MAX_CHILDREN = 6;

/* ---------- dates ---------- */
export const parseDay = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const fmtDay = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
export const fmtWeekday = (d: Date) => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
export const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Each season has three 4-week blocks of 8 classes. */
export function periods(seasonIndex: number): Period[] {
  return [0, 1, 2].map(b => {
    const start = addDays(parseDay(SEASONS[seasonIndex].start), b * 28);
    return { index: b, name: `Block ${b + 1}`, start, end: addDays(start, 25), full: (seasonIndex * 3 + b) % 7 === 5 };
  });
}

/** Places still free in a group for one season/period/shift (deterministic sample numbers). */
export function spotsLeft(seasonIndex: number, periodIndex: number | null, shiftIndex: number | null, groupIndex: number): number | null {
  if (periodIndex == null || shiftIndex == null) return null;
  if (periods(seasonIndex)[periodIndex].full) return 0;
  const g = GROUPS[groupIndex];
  let h = (seasonIndex * 73856093) ^ (periodIndex * 19349663) ^ (shiftIndex * 83492791) ^ ((groupIndex + 1) * 2654435761);
  h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; h = (h ^ (h >>> 13)) >>> 0;
  return g.cap - Math.min(g.cap, h % (g.cap + 3));
}

/** Age in whole years on a given day. */
export function ageOn(dob: string, day: Date): number {
  const b = parseDay(dob);
  let a = day.getFullYear() - b.getFullYear();
  const m = day.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && day.getDate() < b.getDate())) a--;
  return a;
}
export const fitsAge = (groupIndex: number, age: number) => age >= GROUPS[groupIndex].min && age <= GROUPS[groupIndex].max;

/** Best group for an age that still has room (prefers the parent's chosen group). */
export function suggestGroup(age: number, preferred: number | null, spots: (g: number) => number | null): number {
  if (preferred != null && fitsAge(preferred, age) && (spots(preferred) ?? 1) > 0) return preferred;
  return GROUPS.findIndex((_, i) => fitsAge(i, age) && (spots(i) ?? 1) > 0);
}

/** First class and every class date in a block for a shift. */
export function classDates(seasonIndex: number, periodIndex: number, shiftIndex: number): Date[] {
  const sh = SHIFTS[shiftIndex], map: Record<string, number> = { SU: 0, MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6 };
  const days = sh.byday.map(x => map[x]), out: Date[] = [];
  for (let d = new Date(periods(seasonIndex)[periodIndex].start); out.length < SESSIONS_PER_BLOCK; d = addDays(d, 1)) {
    if (days.includes(d.getDay())) { const c = new Date(d); c.setHours(sh.h, sh.m); out.push(c); }
  }
  return out;
}

/** KWD has 3 decimals (fils). */
export const kwd = (n: number) => `KWD ${n.toFixed(3)}`;
