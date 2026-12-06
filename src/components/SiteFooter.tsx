import Link from 'next/link';
import { CONTACT, NAV } from '@/lib/site';
import { Logo } from './SiteHeader';
import styles from './SiteFooter.module.css';

/** Footer: about line, page links, contact and opening hours. */
export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.grid}`}>
        <div className={styles.about}>
          <Logo />
          <p>Swimming classes for children aged 3 to 16 in small groups, with certified coaches and a lifeguard at every session.</p>
        </div>
        <nav aria-label="Footer">
          <h2>Explore</h2>
          <ul>{NAV.map(n => <li key={n.href}><Link href={n.href}>{n.label}</Link></li>)}<li><Link href="/book">Book classes</Link></li></ul>
        </nav>
        <div>
          <h2>Contact</h2>
          <address>
            {CONTACT.address.map(l => <span key={l}>{l}</span>)}
            <span className="tabular">{CONTACT.phone}</span>
            <span>{CONTACT.email}</span>
          </address>
        </div>
        <div>
          <h2>Reception hours</h2>
          <dl className={styles.hours}>{CONTACT.hours.map(([d, h]) => <div key={d}><dt>{d}</dt><dd>{h}</dd></div>)}</dl>
        </div>
      </div>
      <div className={`container ${styles.legal}`}>
        <span>© 2027 Ripple Swim School</span>
        <span>Prices in KWD · Sample website, no real bookings or payments</span>
      </div>
    </footer>
  );
}
