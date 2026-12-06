import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import { GROUPS, kwd } from '@/lib/data';
import { GROUP_DETAILS } from '@/lib/site';
import { Chip } from './Chip';
import { GroupDot } from './GroupDot';
import styles from './GroupCard.module.css';

/** One class group (pool lane). `compact` for overview grids; full shows skills and when to move up. */
export function GroupCard({ index, price, compact }: { index: number; price: number; compact?: boolean }) {
  const g = GROUPS[index], d = GROUP_DETAILS[g.id];
  return (
    <article id={compact ? undefined : g.id} className={`${styles.card} ${compact ? styles.compact : ''}`} style={{ ['--lane' as string]: g.color }}>
      <div className={styles.top}>
        <span className={styles.lane}>Lane {index + 1}</span>
        <Chip tone="aqua">Ages {g.min}–{g.max}</Chip>
      </div>
      <h3><GroupDot group={index} size={10} />{g.name}</h3>
      <p className={styles.level}>{g.level} · {g.ratio}</p>
      <p className={styles.summary}>{d.summary}</p>
      {!compact && (
        <>
          <h4>What they work on</h4>
          <ul className={styles.skills}>{d.skills.map(s => <li key={s}><Check aria-hidden />{s}</li>)}</ul>
          <p className={styles.moveUp}><b>Ready to move up when:</b> {d.moveUp}</p>
        </>
      )}
      <div className={styles.foot}>
        <span className="tabular"><b>{kwd(price)}</b> / block</span>
        {compact
          ? <Link href={`/classes#${g.id}`} className={styles.more}>Details<ArrowRight aria-hidden /></Link>
          : <Link href="/book" className={styles.more}>Book<ArrowRight aria-hidden /></Link>}
      </div>
    </article>
  );
}
