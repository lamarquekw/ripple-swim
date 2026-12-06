import type { ReactNode } from 'react';
import { CircleAlert, CircleCheck, Info } from 'lucide-react';
import styles from './Card.module.css';

/** White content card with an optional title row (title, short description, action on the right). */
export function Card({ title, description, action, children, className }: { title?: ReactNode; description?: ReactNode; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`${styles.card} ${className ?? ''}`}>
      {(title || action) && (
        <div className={styles.head}>
          <h2>{title}</h2>
          {description && <span className={styles.desc}>{description}</span>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

type AlertTone = 'info' | 'success' | 'error' | 'family';
const ICON: Record<AlertTone, ReactNode> = { info: <Info />, success: <CircleCheck />, error: <CircleAlert />, family: <Info /> };

/** Inline message box: info, success, error, or the warm "family discount" note. */
export function Alert({ tone = 'info', title, children, icon }: { tone?: AlertTone; title: ReactNode; children?: ReactNode; icon?: ReactNode }) {
  return (
    <div className={`${styles.alert} ${styles[tone]}`} role={tone === 'error' ? 'alert' : 'status'}>
      {icon ?? ICON[tone]}
      <b>{title}</b>
      {children && <p>{children}</p>}
    </div>
  );
}

/** Sticky bottom bar holding the screen's main action — always within thumb reach. */
export function BottomBar({ children, note }: { children: ReactNode; note?: ReactNode }) {
  return (
    <div className={styles.bottom}>
      {children}
      {note && <div className={styles.note}>{note}</div>}
    </div>
  );
}
