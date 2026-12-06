import type { Metadata } from 'next';
import { SHIFTS } from '@/lib/data';
import { Button } from '@/components/Button';
import { PageHero, Section } from '@/components/Section';
import { TimetableGrid } from '@/components/TimetableGrid';
import styles from '../pages.module.css';

export const metadata: Metadata = { title: 'Timetable', description: 'Places left in every group and shift, by season and block. Tap a slot to book it.' };

export default function TimetablePage() {
  return (
    <>
      <PageHero title="Timetable" lead="Choose a season and block to see places left in every group. Tap a free slot to book it straight away." />
      <Section>
        <TimetableGrid />
      </Section>
      <Section tone="tint" title="Shift times" intro="Every shift is two 45-minute classes a week. Please arrive 10 minutes early to change.">
        <div className={styles.split}>
          <table className={`${styles.priceTable} ${styles.card}`}>
            <thead><tr><th>Shift</th><th>Days</th><th>Time</th></tr></thead>
            <tbody>{SHIFTS.map(s => <tr key={s.id}><td>{s.name}</td><td>{s.days}</td><td>{s.time}</td></tr>)}</tbody>
          </table>
          <div className={styles.card}>
            <h3>Missed a class?</h3>
            <p>Tell reception before the class and join one make-up session in the same block, in any shift with space.</p>
            <div style={{ marginTop: 14 }}><Button href="/contact" variant="outline">Contact reception</Button></div>
          </div>
        </div>
      </Section>
    </>
  );
}
