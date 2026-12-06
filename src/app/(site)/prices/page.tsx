import type { Metadata } from 'next';
import { CreditCard, Leaf, Snowflake, Sprout, Store, Sun } from 'lucide-react';
import { GROUPS, SEASONS, fmtDay, kwd, periods } from '@/lib/data';
import { DiscountTiers } from '@/components/DiscountBadge';
import { PriceCalculator } from '@/components/PriceCalculator';
import { PageHero, Section } from '@/components/Section';
import styles from '../pages.module.css';

export const metadata: Metadata = { title: 'Prices', description: 'Prices per child per 4-week block, the family discount (10% for 2 children, 15% for 3 or more) and a calculator.' };

const ICONS = [Snowflake, Sprout, Sun, Leaf];
const SQUAD_EXTRA = GROUPS.find(g => g.id === 'squad')!.extra;

export default function PricesPage() {
  return (
    <>
      <PageHero title="Prices" lead="One price per child for a 4-week block of 8 classes. Siblings save automatically: 10% for 2 children, 15% for 3 or more." />
      <Section title="What will it cost?" intro="Pick a season and how many children you’re booking.">
        <PriceCalculator />
      </Section>
      <Section tone="tint" title="Season prices" intro={`Per child, per block. Swim Squad is ${kwd(SQUAD_EXTRA)} more for stroke analysis and race training.`}>
        <div className={styles.split}>
          <div className={styles.card} style={{ overflowX: 'auto' }}>
            <table className={styles.priceTable}>
              <thead><tr><th>Season</th><th>Dates</th><th>Per child</th></tr></thead>
              <tbody>
                {SEASONS.map((s, i) => {
                  const Icon = ICONS[i], p = periods(i);
                  return (
                    <tr key={s.id}>
                      <td><span className={styles.season}><Icon aria-hidden />{s.name} {s.year}</span></td>
                      <td>{fmtDay(p[0].start)} – {fmtDay(p[2].end)}</td>
                      <td><b>{kwd(s.price)}</b></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className={styles.stack}>
            <div className={styles.card}>
              <h3>Family discount</h3>
              <DiscountTiers count={2} />
              <p className={styles.small}>Applies to everyone in the booking. Siblings can be in different groups and shifts within the same block.</p>
            </div>
            <div className={styles.card}>
              <h3>Ways to pay</h3>
              <ul className={styles.contactList}>
                <li><span className={styles.ic}><CreditCard aria-hidden /></span><span><b>Card online</b>Places confirmed straight away.</span></li>
                <li><span className={styles.ic}><Store aria-hidden /></span><span><b>At reception</b>We hold your places for 48 hours.</span></li>
              </ul>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
