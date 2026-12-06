'use client';

import { useState } from 'react';
import { GROUPS, SEASONS, kwd } from '@/lib/data';
import { totals } from '@/lib/pricing';
import { useBooking } from '@/lib/booking';
import { Button } from './Button';
import { ChildStepper } from './ChildStepper';
import { Chip, ChipRow } from './Chip';
import { PriceSummary } from './PriceSummary';
import { SEASON_ICONS } from './SeasonCard';
import styles from './PriceCalculator.module.css';

const SQUAD = GROUPS.findIndex(g => g.id === 'squad');

/** "What will it cost?" — pick a season and how many children (and how many in Swim Squad) to see the family-discounted total. */
export function PriceCalculator() {
  const { state, setSeason } = useBooking();
  const [season, setLocalSeason] = useState(state.season);
  const [count, setCount] = useState(2);
  const [squad, setSquad] = useState(0);
  const groups = Array.from({ length: count }, (_, i) => (i < Math.min(squad, count) ? SQUAD : 0));
  const t = totals(season, groups);

  return (
    <div className={styles.calc}>
      <div className={styles.inputs}>
        <ChipRow label="Season">
          {SEASONS.map((s, i) => {
            const Icon = SEASON_ICONS[i];
            return <Chip key={s.id} size="md" icon={<Icon />} selected={season === i} onClick={() => setLocalSeason(i)}>{s.name}</Chip>;
          })}
        </ChipRow>
        <ChildStepper value={count} onChange={n => { setCount(n); setSquad(q => Math.min(q, n)); }} />
        <label className={styles.squad}>
          <span>Of them, in Swim Squad<small>{kwd(GROUPS[SQUAD].extra)} more per child</small></span>
          <select value={squad} onChange={e => setSquad(Number(e.target.value))}>
            {Array.from({ length: count + 1 }, (_, i) => <option key={i} value={i}>{i}</option>)}
          </select>
        </label>
      </div>
      <div className={styles.result}>
        <p className={styles.label}>{SEASONS[season].name} {SEASONS[season].year} · one 4-week block</p>
        <p className={styles.total}><span className="tabular">{kwd(t.total)}</span></p>
        <p className={styles.per}>≈ {kwd(t.total / count)} per child · {kwd(t.total / count / 8)} per class</p>
        <PriceSummary {...t} />
        <Button href="/book" block size="lg" onClick={() => setSeason(season)}>Book {SEASONS[season].name}</Button>
      </div>
    </div>
  );
}
