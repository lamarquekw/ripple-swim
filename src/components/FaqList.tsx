import { ChevronDown } from 'lucide-react';
import styles from './FaqList.module.css';

/** Questions and answers as expandable rows (native <details>, works without JavaScript). */
export function FaqList({ items, openFirst }: { items: { q: string; a: string }[]; openFirst?: boolean }) {
  return (
    <div className={styles.list}>
      {items.map((it, i) => (
        <details key={it.q} className={styles.item} open={openFirst && i === 0}>
          <summary>{it.q}<ChevronDown aria-hidden /></summary>
          <p>{it.a}</p>
        </details>
      ))}
    </div>
  );
}
