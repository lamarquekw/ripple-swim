import type { ReactNode } from 'react';
import styles from './Chip.module.css';

export type ChipTone = 'neutral' | 'aqua' | 'sand' | 'coral' | 'success' | 'warning' | 'muted' | 'ink';

type ChipProps = {
  children: ReactNode;
  tone?: ChipTone;
  icon?: ReactNode;
  /** Optional second line (e.g. days and times under a shift name). */
  sub?: ReactNode;
  size?: 'sm' | 'md';
  /** Struck-through, for things no longer available. */
  strike?: boolean;
  /** Makes the chip a toggle button (e.g. picking a shift). */
  selected?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  title?: string;
};

/** Small rounded label. Static by default; becomes a selectable toggle when given onClick. */
export function Chip({ children, tone = 'neutral', icon, sub, size = 'sm', strike, selected, onClick, disabled, title }: ChipProps) {
  const className = [styles.chip, styles[tone], styles[size], strike && styles.strike, onClick && styles.toggle, selected && styles.selected, sub && styles.stacked]
    .filter(Boolean).join(' ');
  const body = sub ? <><span className={styles.main}>{icon}{children}</span><small className={styles.sub}>{sub}</small></> : <>{icon}{children}</>;
  if (onClick) {
    return <button type="button" className={className} aria-pressed={!!selected} onClick={onClick} disabled={disabled} title={title}>{body}</button>;
  }
  return <span className={className} title={title}>{body}</span>;
}

/** Row of chips that wraps on small screens; `fill` makes toggle chips share the width equally. */
export function ChipRow({ children, label, fill }: { children: ReactNode; label?: string; fill?: boolean }) {
  return <div className={`${styles.row} ${fill ? styles.fill : ''}`} role={label ? 'group' : undefined} aria-label={label}>{children}</div>;
}
