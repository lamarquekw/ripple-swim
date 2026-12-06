import { BadgePercent, ShieldCheck, Users } from 'lucide-react';
import { GROUPS, SEASONS } from '@/lib/data';
import { FAQ } from '@/lib/site';
import { pricePerChild } from '@/lib/pricing';
import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { DiscountTiers } from '@/components/DiscountBadge';
import { FaqList } from '@/components/FaqList';
import { FeatureGrid, StepsList } from '@/components/FeatureGrid';
import { GroupCard } from '@/components/GroupCard';
import { CtaBand, Section } from '@/components/Section';
import { SeasonExplorer, SeasonPool } from '@/components/SeasonExplorer';
import styles from './home.module.css';

const HOW: [string, string][] = [
  ['Choose a season', 'Dates, pool and price'],
  ['Pick a class', 'Period, shift and group (lane)'],
  ['Add your children', 'We check each child’s age fits'],
  ['See your discount', 'Applied automatically for siblings'],
  ['Pay', 'Card now, or at reception within 48 hours'],
];

export default function HomePage() {
  const summer = SEASONS.findIndex(s => s.id === 'summer');
  return (
    <>
      <section className={styles.hero}>
        <div className={`container ${styles.heroGrid}`}>
          <div className={styles.heroText}>
            <Chip tone="sand">Ages 3–16 · Kuwait</Chip>
            <h1>Swimming classes your children will love</h1>
            <p>Small groups, certified coaches and a lifeguard at every session. Pick a season, a time and a lane, and book a 4-week block in about 2 minutes.</p>
            <div className={styles.heroActions}>
              <Button href="/book" size="lg">Book classes</Button>
              <Button href="/timetable" size="lg" variant="outline">See the timetable</Button>
            </div>
            <ul className={styles.proof}>
              <li><ShieldCheck aria-hidden />Lifeguard on deck</li>
              <li><Users aria-hidden />From 1 coach : 3</li>
              <li><BadgePercent aria-hidden />Families save up to 15%</li>
            </ul>
          </div>
          <div className={styles.heroPool}><SeasonPool height={380} /></div>
        </div>
      </section>

      <Section id="seasons" eyebrow="Seasons" title="Four seasons, three blocks each" intro="Every season has three 4-week blocks with 8 classes. Switch season to see dates, prices and how full it is.">
        <div className={styles.seasonGrid}>
          <SeasonExplorer />
          <div className={styles.howCard}>
            <h3>How booking works</h3>
            <StepsList steps={HOW} />
          </div>
        </div>
      </Section>

      <Section id="groups" tone="tint" eyebrow="Groups" title="Five lanes, one for every level" intro="Children are grouped by age and ability. Each group has its own lane, coach ratio and goals."
        action={<Button href="/classes" variant="outline">All class details</Button>}>
        <div className={styles.groupGrid}>
          {GROUPS.map((g, i) => <GroupCard key={g.id} index={i} price={pricePerChild(summer, i)} compact />)}
        </div>
        <p className={styles.note}>Prices shown for Summer 2027. Other seasons from KWD 42.000.</p>
      </Section>

      <Section id="family" eyebrow="Family discount" title="Bring the siblings, pay less" intro="The discount is applied automatically when you book more than one child in the same block.">
        <div className={styles.familyGrid}>
          <DiscountTiers count={3} />
          <div className={styles.familyText}>
            <p><b>2 children:</b> 10% off for everyone. <b>3 or more:</b> 15% off for everyone. Siblings can be in different groups.</p>
            <Button href="/prices" variant="outline">Work out your price</Button>
          </div>
        </div>
      </Section>

      <Section id="why" tone="tint" eyebrow="Why Ripple" title="Safe, warm and small enough to notice every child">
        <FeatureGrid />
      </Section>

      <Section id="faq" eyebrow="Questions" title="Parents often ask" action={<Button href="/faq" variant="outline">All questions</Button>}>
        <FaqList items={FAQ.slice(0, 4)} openFirst />
      </Section>

      <CtaBand title="Ready for the pool?" text={`Places for ${SEASONS[summer].name} ${SEASONS[summer].year} are ${SEASONS[summer].booked}% booked. Pick your lane before it fills.`}>
        <Button href="/book" size="lg" variant="coral">Book classes</Button>
        <Button href="/contact" size="lg" variant="outline">Ask a question</Button>
      </CtaBand>
    </>
  );
}
