'use client';

import { SEASONS } from '@/lib/data';
import { useBooking } from '@/lib/booking';
import { Button } from './Button';
import { PoolScene } from './PoolScene';
import { SEASON_ICONS, SeasonCard, SeasonTabs } from './SeasonCard';
import styles from './SeasonExplorer.module.css';

/** The 3D pool in the season the parent is looking at (shared with the booking flow). */
export function SeasonPool({ height = 360 }: { height?: number }) {
  const { state } = useBooking();
  const s = SEASONS[state.season], Icon = SEASON_ICONS[state.season];
  return (
    <PoolScene season={state.season} mode="hero" height={height}>
      <div className={styles.badge}><b><Icon aria-hidden />{s.name} {s.year}</b>{s.setting}</div>
      <div className={styles.hint}>Drag to look around</div>
    </PoolScene>
  );
}

/** Season tabs + season card + "book this season". Changing season also changes the pool and the booking. */
export function SeasonExplorer() {
  const { state, setSeason } = useBooking();
  const s = SEASONS[state.season];
  const step = (dir: 1 | -1) => setSeason((state.season + dir + SEASONS.length) % SEASONS.length);
  return (
    <div className={styles.explorer}>
      <SeasonTabs value={state.season} onChange={setSeason} />
      <SeasonCard index={state.season} onSwipe={step} />
      <Button href="/book" size="lg" block>Choose {s.name} classes</Button>
    </div>
  );
}
