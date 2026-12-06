'use client';

import { Leaf, Snowflake, Sprout, Sun } from 'lucide-react';
import { useRef } from 'react';
import { SEASONS, SESSIONS_PER_BLOCK, fmtDay, kwd, periods } from '@/lib/data';
import { Chip } from './Chip';
import styles from './SeasonCard.module.css';

export const SEASON_ICONS = [Snowflake, Sprout, Sun, Leaf];

/** Segmented switch for the four seasons. */
export function SeasonTabs({ value, onChange }: { value: number; onChange: (i: number) => void }) {
  return (
    <div className={styles.tabs} role="tablist" aria-label="Swimming seasons">
      {SEASONS.map((s, i) => {
        const Icon = SEASON_ICONS[i];
        return (
          <button key={s.id} type="button" role="tab" aria-selected={i === value} className={i === value ? styles.tabOn : styles.tab} onClick={() => onChange(i)}>
            <Icon aria-hidden />{s.name}
          </button>
        );
      })}
    </div>
  );
}

/** Summary of one season: dates, price, pool, groups and how full it is. Swipe sideways to change season. */
export function SeasonCard({ index, onSwipe }: { index: number; onSwipe?: (dir: 1 | -1) => void }) {
  const s = SEASONS[index], ps = periods(index), startX = useRef<number | null>(null);
  return (
    <article
      className={styles.card}
      onPointerDown={e => { startX.current = e.clientX; }}
      onPointerUp={e => {
        if (startX.current == null || !onSwipe) return;
        const dx = e.clientX - startX.current; startX.current = null;
        if (Math.abs(dx) > 60) onSwipe(dx < 0 ? 1 : -1);
      }}
    >
      <div className={styles.head}>
        <h2>{s.name} {s.year}</h2>
        {s.tag && <Chip tone="coral">{s.tag}</Chip>}
      </div>
      <p className={styles.sub}>{fmtDay(ps[0].start)} – {fmtDay(ps[2].end)} · {s.blurb}</p>
      <dl className={styles.facts}>
        <div><dt>From</dt><dd className="tabular">{kwd(s.price)}</dd><dt>per child / block</dt></div>
        <div><dt>Each block</dt><dd>4 weeks</dd><dt>{SESSIONS_PER_BLOCK} classes</dt></div>
        <div><dt>Where</dt><dd>{s.setting.split(' + ')[0]}</dd><dt>{s.temp}</dt></div>
        <div><dt>Groups</dt><dd>5 levels</dd><dt>ages 3–16</dt></div>
      </dl>
      <div className={styles.meter}><span>{s.booked}% booked</span><span>{s.booked > 75 ? 'Filling fast' : 'Good availability'}</span></div>
      <div className={styles.fill} role="progressbar" aria-valuenow={s.booked} aria-valuemin={0} aria-valuemax={100} aria-label="Season booked">
        <i style={{ width: `${s.booked}%` }} />
      </div>
    </article>
  );
}
