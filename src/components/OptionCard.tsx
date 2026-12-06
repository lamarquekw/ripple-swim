import type { ReactNode } from 'react';
import styles from './OptionCard.module.css';

type OptionCardProps = {
  title: ReactNode;
  description?: ReactNode;
  /** Icon or small tile on the left. */
  leading?: ReactNode;
  /** Badge or price on the right. */
  trailing?: ReactNode;
  selected: boolean;
  disabled?: boolean;
  onSelect: () => void;
};

/** One choice in a single-choice list (period, group, payment method). Whole card is the tap target. */
export function OptionCard({ title, description, leading, trailing, selected, disabled, onSelect }: OptionCardProps) {
  return (
    <button type="button" role="radio" aria-checked={selected} disabled={disabled} onClick={onSelect}
      className={`${styles.opt} ${selected ? styles.on : ''}`}>
      {leading && <span className={styles.leading}>{leading}</span>}
      <span className={styles.text}>
        <b>{title}</b>
        {description && <small>{description}</small>}
      </span>
      {trailing}
      <span className={styles.radio} aria-hidden />
    </button>
  );
}

/** Wrapper that gives a list of OptionCards radio-group semantics. */
export function OptionList({ label, children }: { label: string; children: ReactNode }) {
  return <div role="radiogroup" aria-label={label} className={styles.list}>{children}</div>;
}
