import type { Metadata } from 'next';
import { GROUPS, SEASONS } from '@/lib/data';
import { pricePerChild } from '@/lib/pricing';
import { Button } from '@/components/Button';
import { Chip, ChipRow } from '@/components/Chip';
import { GroupDot } from '@/components/GroupDot';
import { GroupCard } from '@/components/GroupCard';
import { CtaBand, PageHero, Section } from '@/components/Section';
import styles from '../pages.module.css';

export const metadata: Metadata = { title: 'Classes', description: 'Five swimming groups from Little Ducks (3–5) to Swim Squad (12–16): what each learns and when children move up.' };

export default function ClassesPage() {
  const summer = SEASONS.findIndex(s => s.id === 'summer');
  return (
    <>
      <PageHero title="Classes" lead="Five groups, each in its own lane. Children are placed by age, and coaches move them up when they’re ready.">
        <Button href="/book">Book classes</Button>
        <Button href="/timetable" variant="outline">See places left</Button>
      </PageHero>
      <Section>
        <nav aria-label="Jump to a group" className={styles.jump}>
          <ChipRow>
            {GROUPS.map((g, i) => <a key={g.id} href={`#${g.id}`} className={styles.jumpLink}><Chip size="md" icon={<GroupDot group={i} />}>{g.name} · {g.min}–{g.max}</Chip></a>)}
          </ChipRow>
        </nav>
        <div className={styles.groupList}>
          {GROUPS.map((g, i) => <GroupCard key={g.id} index={i} price={pricePerChild(summer, i)} />)}
        </div>
        <p className={styles.small}>Prices are per child for one 4-week block (8 classes) in Summer 2027. Winter and Autumn are KWD 45.000, Spring KWD 42.000; Swim Squad is KWD 10.000 more.</p>
      </Section>
      <CtaBand title="Not sure which group?" text="Enter your child’s date of birth when you book and we’ll suggest the right lane.">
        <Button href="/book" size="lg" variant="coral">Start booking</Button>
      </CtaBand>
    </>
  );
}
