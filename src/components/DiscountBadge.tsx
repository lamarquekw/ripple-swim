import { BadgePercent } from 'lucide-react';
import { DISCOUNT_TIERS, discountPercent } from '@/lib/pricing';
import { Chip } from './Chip';
import styles from './DiscountBadge.module.css';

/** Compact badge with the family discount for a number of children ("10% family discount"). Hidden below 2 children unless `showZero`. */
export function DiscountBadge({ count, showZero = false }: { count: number; showZero?: boolean }) {
  const pct = discountPercent(count);
  if (!pct && !showZero) return null;
  return pct
    ? <Chip tone="success" icon={<BadgePercent />}>{pct}% family discount</Chip>
    : <Chip tone="muted">No discount yet</Chip>;
}

/** The three discount tiers side by side, with the parent's current tier highlighted. */
export function DiscountTiers({ count }: { count: number }) {
  const current = Math.min(Math.max(count, 1), 3);
  return (
    <div className={styles.tiers} role="list" aria-label="Family discount tiers">
      {DISCOUNT_TIERS.map(t => (
        <div key={t.children} role="listitem" className={`${styles.tier} ${t.children === current ? styles.on : ''}`} aria-current={t.children === current || undefined}>
          <b className="tabular">{t.percent}%</b>
          <small>{t.label}</small>
        </div>
      ))}
    </div>
  );
}
