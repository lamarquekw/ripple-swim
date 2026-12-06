import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import styles from './ScreenHeader.module.css';

export const BOOKING_STEPS = ['Class', 'Children', 'Discount', 'Pay'] as const;

/** Progress bar for the 4 booking steps. `current` is 0-based. */
export function StepProgress({ current }: { current: number }) {
  return (
    <ol className={styles.steps} aria-label={`Step ${current + 1} of ${BOOKING_STEPS.length}`}>
      {BOOKING_STEPS.map((s, i) => (
        <li key={s} className={i < current ? styles.done : i === current ? styles.cur : undefined} aria-current={i === current ? 'step' : undefined}>{s}</li>
      ))}
    </ol>
  );
}

/** Screen title with a back link and (optionally) the booking progress. Anything passed as children stays pinned under it (e.g. the pool). */
export function ScreenHeader({ title, backHref, step, children }: { title: string; backHref?: string; step?: number; children?: React.ReactNode }) {
  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        {backHref && <Link href={backHref} className={styles.back} aria-label="Back"><ChevronLeft /></Link>}
        <h1>{title}</h1>
      </div>
      {step != null && <StepProgress current={step} />}
      {children && <div className={styles.pinned}>{children}</div>}
    </header>
  );
}
