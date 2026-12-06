import type { Metadata } from 'next';
import { FAQ } from '@/lib/site';
import { Button } from '@/components/Button';
import { FaqList } from '@/components/FaqList';
import { CtaBand, PageHero, Section } from '@/components/Section';
import styles from '../pages.module.css';

export const metadata: Metadata = { title: 'FAQ', description: 'Answers about booking, the family discount, classes, what to bring and pool safety.' };

const GROUPS = ['Booking', 'Classes', 'Pool'] as const;

export default function FaqPage() {
  return (
    <>
      <PageHero title="Questions & answers" lead="Everything parents usually ask before the first class. Can’t find yours? Message us." />
      <Section>
        <div className={styles.stack}>
          {GROUPS.map(g => (
            <div key={g} className={styles.faqGroup}>
              <h2>{g}</h2>
              <FaqList items={FAQ.filter(f => f.group === g)} />
            </div>
          ))}
        </div>
      </Section>
      <CtaBand title="Still have a question?" text="Our reception team usually replies within one working day.">
        <Button href="/contact" size="lg" variant="coral">Contact us</Button>
      </CtaBand>
    </>
  );
}
