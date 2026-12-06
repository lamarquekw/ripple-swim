import type { Metadata } from 'next';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { CONTACT } from '@/lib/site';
import { ContactForm } from '@/components/ContactForm';
import { PageHero, Section } from '@/components/Section';
import styles from '../pages.module.css';

export const metadata: Metadata = { title: 'Contact', description: 'Call, WhatsApp, email or visit Ripple Swim School. Reception hours and a question form.' };

export default function ContactPage() {
  return (
    <>
      <PageHero title="Contact us" lead="Questions about groups, times or a free trial class? Reach us however suits you." />
      <Section>
        <div className={styles.split}>
          <ContactForm />
          <div className={styles.stack}>
            <div className={styles.card}>
              <ul className={styles.contactList}>
                <li><span className={styles.ic}><Phone aria-hidden /></span><span><b>Phone</b><span className="tabular">{CONTACT.phone}</span></span></li>
                <li><span className={styles.ic}><MessageCircle aria-hidden /></span><span><b>WhatsApp</b><span className="tabular">{CONTACT.whatsapp}</span></span></li>
                <li><span className={styles.ic}><Mail aria-hidden /></span><span><b>Email</b><span>{CONTACT.email}</span></span></li>
                <li><span className={styles.ic}><MapPin aria-hidden /></span><span><b>Address</b><address>{CONTACT.address.map(l => <span key={l} style={{ display: 'block' }}>{l}</span>)}</address></span></li>
              </ul>
            </div>
            <div className={styles.card}>
              <h3><Clock aria-hidden style={{ width: 16, height: 16, verticalAlign: -2, marginRight: 6 }} />Reception hours</h3>
              <dl className={styles.hours}>{CONTACT.hours.map(([d, h]) => <div key={d}><dt>{d}</dt><dd>{h}</dd></div>)}</dl>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
