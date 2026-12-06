'use client';

import { Minus, Plus } from 'lucide-react';
import { MAX_CHILDREN } from '@/lib/data';
import { nextDiscount } from '@/lib/pricing';
import { DiscountBadge } from './DiscountBadge';
import styles from './ChildStepper.module.css';

/** "How many children?" − / + control. Shows the family discount it unlocks and what one more child would save. */
export function ChildStepper({ value, onChange, min = 1, max = MAX_CHILDREN }: { value: number; onChange: (n: number) => void; min?: number; max?: number }) {
  const hint = nextDiscount(value);
  return (
    <div className={styles.wrap}>
      <div className={styles.row}>
        <div className={styles.label} id="child-stepper-label">
          <b>How many children?</b>
          <DiscountBadge count={value} />
        </div>
        <div className={styles.stepper} role="group" aria-labelledby="child-stepper-label">
          <button type="button" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="One child fewer"><Minus /></button>
          <output aria-live="polite" className="tabular">{value}</output>
          <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="One more child"><Plus /></button>
        </div>
      </div>
      {hint && value < max && <p className={styles.hint}>{hint.message}.</p>}
    </div>
  );
}
