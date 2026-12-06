import { kwd } from '@/lib/data';
import styles from './PriceSummary.module.css';

/** Subtotal, family discount and total, in KWD. */
export function PriceSummary({ count, subtotal, percent, discount, total }: { count: number; subtotal: number; percent: number; discount: number; total: number }) {
  return (
    <dl className={styles.sum}>
      <div><dt>{count} child{count === 1 ? '' : 'ren'} × 1 block</dt><dd>{kwd(subtotal)}</dd></div>
      {percent > 0 && <div className={styles.disc}><dt>Family discount ({percent}%)</dt><dd>−{kwd(discount)}</dd></div>}
      <div className={styles.tot}><dt>Total</dt><dd>{kwd(total)}</dd></div>
    </dl>
  );
}

/** Label/value rows (booking details on the confirmation screen). */
export function DetailList({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className={styles.kv}>
      {rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
    </dl>
  );
}
