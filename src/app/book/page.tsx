'use client';

import { Moon, Sun, Sunrise } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { GROUPS, SEASONS, SESSIONS_PER_BLOCK, SHIFTS, fmtDay, kwd, periods } from '@/lib/data';
import { pricePerChild } from '@/lib/pricing';
import { useBooking } from '@/lib/booking';
import { Button } from '@/components/Button';
import { Alert, BottomBar, Card } from '@/components/Card';
import { Chip, ChipRow } from '@/components/Chip';
import { GroupDot } from '@/components/GroupDot';
import { OptionCard, OptionList } from '@/components/OptionCard';
import { PoolScene } from '@/components/PoolScene';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Screen, ScreenBody } from '@/components/Screen';
import { SpotsBadge } from '@/components/SpotsBadge';
import styles from './book.module.css';

const SHIFT_ICONS = [Sunrise, Sun, Moon];

export default function ClassPage() {
  const router = useRouter();
  const { state, spots, setPeriod, setShift, setGroup } = useBooking();
  const [notice, setNotice] = useState<string | null>(null);
  const groupRef = useRef<HTMLDivElement>(null);
  const season = SEASONS[state.season];
  const ready = state.period != null && state.shift != null;
  const lanes = GROUPS.map((_, i) => ({ left: spots(i) }));

  // once the slot is chosen, bring the groups into view
  const wasReady = useRef(ready);
  useEffect(() => {
    if (ready && !wasReady.current) groupRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    wasReady.current = ready;
  }, [ready]);

  const pick = (i: number) => {
    if (!ready) { setNotice('Pick a period and a shift first, then choose a lane.'); return; }
    if (spots(i) === 0) { setNotice(`Lane ${i + 1} · ${GROUPS[i].name} is full for this slot. Try another group or shift.`); return; }
    setNotice(null); setGroup(i);
  };

  const cta = !ready ? 'Pick a period and a shift' : state.group == null ? 'Pick a group to continue' : `Continue with ${GROUPS[state.group].name}`;

  return (
    <Screen>
      <ScreenHeader title={`${season.name} ${season.year}`} backHref="/" step={0}>
        <PoolScene season={state.season} mode="pick" lanes={lanes} selected={state.group} onPickLane={pick} height={200}>
          <div className={styles.poolHint}>{ready ? 'Tap a lane to pick a group' : 'Pick a period & shift first'}</div>
        </PoolScene>
      </ScreenHeader>
      <ScreenBody>
        {notice && <Alert tone="error" title={notice} />}

        <Card title="Period" description={`4 weeks · ${SESSIONS_PER_BLOCK} classes`}>
          <OptionList label="Period">
            {periods(state.season).map(p => (
              <OptionCard key={p.index} selected={state.period === p.index} disabled={p.full} onSelect={() => setPeriod(p.index)}
                title={`${p.name} · ${fmtDay(p.start)} – ${fmtDay(p.end)}`} description={`4 weeks · ${SESSIONS_PER_BLOCK} classes`}
                trailing={p.full ? <Chip tone="muted" strike>Full</Chip> : undefined} />
            ))}
          </OptionList>
        </Card>

        <Card title="Shift" description="2 classes a week">
          <ChipRow label="Shift" fill>
            {SHIFTS.map((sh, i) => {
              const Icon = SHIFT_ICONS[i];
              return <Chip key={sh.id} size="md" icon={<Icon />} sub={<>{sh.days}<br />{sh.time}</>} selected={state.shift === i} onClick={() => setShift(i)}>{sh.name}</Chip>;
            })}
          </ChipRow>
        </Card>

        <div ref={groupRef} className={styles.anchor}>
          <Card title="Group" description="Each lane is a group">
            {!ready && <p className={styles.note}>Pick a period and a shift to see the places left in each group.</p>}
            <OptionList label="Group">
              {GROUPS.map((g, i) => (
                <OptionCard key={g.id} selected={state.group === i} disabled={ready && spots(i) === 0} onSelect={() => pick(i)}
                  leading={`L${i + 1}`} title={<><GroupDot group={i} />{g.name}</>}
                  description={<>Ages {g.min}–{g.max} · {g.level} · {g.ratio}<br /><span className={styles.price}>{kwd(pricePerChild(state.season, i))} per child</span></>}
                  trailing={<SpotsBadge left={spots(i)} />} />
              ))}
            </OptionList>
          </Card>
        </div>
      </ScreenBody>
      <BottomBar>
        <Button size="lg" block disabled={!ready || state.group == null} onClick={() => router.push('/book/children')}>{cta}</Button>
      </BottomBar>
    </Screen>
  );
}
