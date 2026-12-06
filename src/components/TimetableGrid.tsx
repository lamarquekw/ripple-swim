'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { GROUPS, SEASONS, SHIFTS, fmtDay, periods, spotsLeft } from '@/lib/data';
import { useBooking } from '@/lib/booking';
import { Chip, ChipRow } from './Chip';
import { GroupDot } from './GroupDot';
import { SEASON_ICONS } from './SeasonCard';
import styles from './TimetableGrid.module.css';

/** Groups × shifts for one season block, with places left. Tap a free slot to start booking it. */
export function TimetableGrid() {
  const router = useRouter();
  const { state, setSeason, setPeriod, setShift, setGroup } = useBooking();
  const [season, setLocalSeason] = useState(state.season);
  const [period, setLocalPeriod] = useState(0);
  const blocks = periods(season), block = blocks[period];

  const book = (shift: number, group: number) => {
    setSeason(season); setPeriod(period); setShift(shift); setGroup(group);
    router.push('/book/children');
  };

  return (
    <div className={styles.wrap}>
      <ChipRow label="Season">
        {SEASONS.map((s, i) => {
          const Icon = SEASON_ICONS[i];
          return <Chip key={s.id} size="md" icon={<Icon />} selected={season === i} onClick={() => { setLocalSeason(i); setLocalPeriod(0); }}>{s.name}</Chip>;
        })}
      </ChipRow>
      <ChipRow label="Block">
        {blocks.map(b => (
          <Chip key={b.index} size="md" selected={period === b.index} onClick={() => setLocalPeriod(b.index)} sub={`${fmtDay(b.start)} – ${fmtDay(b.end)}`}>{b.name}</Chip>
        ))}
      </ChipRow>
      {block.full && <p className={styles.full}>{block.name} is fully booked. Try another block.</p>}
      <div className={styles.scroller}>
        <table className={styles.table}>
          <caption className="visually-hidden">Places left per group and shift, {SEASONS[season].name} {SEASONS[season].year}, {block.name}</caption>
          <thead>
            <tr>
              <th scope="col">Group</th>
              {SHIFTS.map(sh => <th key={sh.id} scope="col">{sh.name}<small>{sh.days}<br />{sh.time}</small></th>)}
            </tr>
          </thead>
          <tbody>
            {GROUPS.map((g, gi) => (
              <tr key={g.id}>
                <th scope="row"><span className={styles.group}><GroupDot group={gi} />{g.name}</span><small>Ages {g.min}–{g.max}</small></th>
                {SHIFTS.map((sh, si) => {
                  const left = spotsLeft(season, period, si, gi) ?? 0;
                  return (
                    <td key={sh.id}>
                      <button type="button" className={`${styles.slot} ${left === 0 ? styles.none : left <= 2 ? styles.few : ''}`} disabled={left === 0}
                        onClick={() => book(si, gi)} aria-label={`${g.name}, ${sh.name}: ${left === 0 ? 'full' : `${left} places left, book`}`}>
                        {left === 0 ? 'Full' : <><b className="tabular">{left}</b> left</>}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={styles.legend}>Tap a slot to book it. Each block is 4 weeks, 2 classes a week, 45 minutes each.</p>
    </div>
  );
}
