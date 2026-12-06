import { Award, Clock, Eye, ShieldCheck, Thermometer, Users, type LucideIcon } from 'lucide-react';
import { FEATURES } from '@/lib/site';
import styles from './FeatureGrid.module.css';

const ICONS: Record<string, LucideIcon> = { shield: ShieldCheck, users: Users, award: Award, thermometer: Thermometer, clock: Clock, eye: Eye };

/** Grid of reasons to choose Ripple (icon, title, one sentence). */
export function FeatureGrid({ items = FEATURES }: { items?: readonly { icon: string; title: string; text: string }[] }) {
  return (
    <ul className={styles.grid}>
      {items.map(f => {
        const Icon = ICONS[f.icon] ?? ShieldCheck;
        return (
          <li key={f.title}>
            <span className={styles.icon}><Icon aria-hidden /></span>
            <h3>{f.title}</h3>
            <p>{f.text}</p>
          </li>
        );
      })}
    </ul>
  );
}

/** Numbered process, e.g. how booking works. Horizontal on wide screens. */
export function StepsList({ steps }: { steps: [string, string][] }) {
  return (
    <ol className={styles.steps}>
      {steps.map(([t, d], i) => <li key={t}><span className="tabular">{i + 1}</span><div><b>{t}</b><small>{d}</small></div></li>)}
    </ol>
  );
}
