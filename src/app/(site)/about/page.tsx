import type { Metadata } from 'next';
import { Button } from '@/components/Button';
import { FeatureGrid } from '@/components/FeatureGrid';
import { SeasonPool } from '@/components/SeasonExplorer';
import { CtaBand, PageHero, Section } from '@/components/Section';
import styles from '../pages.module.css';

export const metadata: Metadata = { title: 'Pool & safety', description: 'Our heated 25 m pool, the shaded summer pool, and how we keep every child safe.' };

const SAFETY = [
  'A qualified lifeguard on deck at every session, separate from the coaches.',
  'Low coach ratios: 1 : 3 for Little Ducks, up to 1 : 10 for the Swim Squad.',
  'Every coach holds a swimming-teacher certificate and current first-aid training.',
  'Children are checked in and out at reception by name.',
  'Medical notes from booking are shared with your child’s coach before the first class.',
  'Children under 5 need a parent or carer on site during the class.',
];

export default function AboutPage() {
  return (
    <>
      <PageHero title="Pool & safety" lead="A warm indoor pool all year, a shaded outdoor pool in summer, and safety routines that never change." />
      <Section>
        <div className={styles.split}>
          <SeasonPool height={360} />
          <div className={styles.stack}>
            <dl className={styles.facts}>
              <div><dt>Main pool</dt><dd>25 m · 5 lanes</dd></div>
              <div><dt>Water</dt><dd>29–30°C</dd></div>
              <div><dt>Depth</dt><dd>0.9 – 1.6 m</dd></div>
              <div><dt>Summer pool</dt><dd>Outdoor, shaded</dd></div>
            </dl>
            <p>Each group swims in its own lane, marked with the group’s colour on the starting block, so children always know where to go. The pool you see here changes with the season: try the season tabs on the home page.</p>
            <p>Changing rooms have family cubicles, lockers and hair dryers. Parents can watch every class from the seated viewing gallery.</p>
          </div>
        </div>
      </Section>
      <Section tone="tint" title="How we keep children safe">
        <div className={styles.split}>
          <div className={styles.card}><ol className={styles.list}>{SAFETY.map(s => <li key={s}>{s}</li>)}</ol></div>
          <div className={styles.card}>
            <h3>Before the first class</h3>
            <p>Add any medical notes or allergies when you book. If your child is nervous about water, tell us and we’ll pair them with a calm coach.</p>
            <div style={{ marginTop: 14 }}><Button href="/faq" variant="outline">Read the FAQ</Button></div>
          </div>
        </div>
      </Section>
      <Section title="Why parents choose Ripple"><FeatureGrid /></Section>
      <CtaBand title="Come and see the pool" text="Book a block, or ask us about a free trial class.">
        <Button href="/book" size="lg" variant="coral">Book classes</Button>
        <Button href="/contact" size="lg" variant="outline">Ask about a trial</Button>
      </CtaBand>
    </>
  );
}
