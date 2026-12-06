import type { ReactNode } from 'react';
import styles from './Section.module.css';

/** Page section with an optional small label, heading and intro line. `tone="tint"` gives it a light aqua band. */
export function Section({ id, eyebrow, title, intro, action, tone, children }: {
  id?: string; eyebrow?: string; title?: ReactNode; intro?: ReactNode; action?: ReactNode; tone?: 'tint'; children: ReactNode;
}) {
  return (
    <section id={id} className={`${styles.section} ${tone === 'tint' ? styles.tint : ''}`} aria-labelledby={id && title ? `${id}-title` : undefined}>
      <div className="container">
        {(title || eyebrow) && (
          <div className={styles.head}>
            <div>
              {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
              {title && <h2 id={id ? `${id}-title` : undefined}>{title}</h2>}
              {intro && <p className={styles.intro}>{intro}</p>}
            </div>
            {action}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}

/** Top of an inner page: title, one-line lead, optional actions. */
export function PageHero({ title, lead, children }: { title: string; lead: ReactNode; children?: ReactNode }) {
  return (
    <div className={styles.pageHero}>
      <div className="container">
        <h1>{title}</h1>
        <p>{lead}</p>
        {children && <div className={styles.actions}>{children}</div>}
      </div>
    </div>
  );
}

/** Closing call to action band. */
export function CtaBand({ title, text, children }: { title: string; text: ReactNode; children: ReactNode }) {
  return (
    <div className="container">
      <div className={styles.cta}>
        <div><h2>{title}</h2><p>{text}</p></div>
        <div className={styles.actions}>{children}</div>
      </div>
    </div>
  );
}
