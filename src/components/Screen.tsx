import type { ReactNode } from 'react';
import styles from './Screen.module.css';

/** Full-height phone screen: header, scrolling body, sticky bottom bar. */
export function Screen({ children }: { children: ReactNode }) {
  return <div className={styles.screen}>{children}</div>;
}

/** Main content column with consistent gutters and spacing. */
export function ScreenBody({ children }: { children: ReactNode }) {
  return <main className={styles.body}>{children}</main>;
}

/** Friendly placeholder when a step is opened without the earlier steps done. */
export function EmptyState({ title, children, action }: { title: string; children: ReactNode; action: ReactNode }) {
  return (
    <div className={styles.empty}>
      <h2>{title}</h2>
      <p>{children}</p>
      {action}
    </div>
  );
}
