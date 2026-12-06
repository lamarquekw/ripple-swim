'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Waves, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { NAV } from '@/lib/site';
import { Button } from './Button';
import styles from './SiteHeader.module.css';

/** Ripple logo: wave mark + name. */
export function Logo() {
  return (
    <Link href="/" className={styles.logo} aria-label="Ripple Swim School, home">
      <span className={styles.mark}><Waves aria-hidden /></span>
      <span>Ripple<small>Swim School</small></span>
    </Link>
  );
}

/** Sticky site header: logo, page links and "Book now". On phones the links move into a slide-down menu. */
export function SiteHeader() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(path);
  if (path !== lastPath) { setLastPath(path); setOpen(false); } // close the menu after navigating

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [open]);

  return (
    <header className={styles.header}>
      <div className={`container ${styles.bar}`}>
        <Logo />
        <nav className={styles.nav} aria-label="Main">
          {NAV.map(n => <Link key={n.href} href={n.href} aria-current={path === n.href ? 'page' : undefined}>{n.label}</Link>)}
        </nav>
        <div className={styles.actions}>
          <Button href="/book" className={styles.book}>Book now</Button>
          <button type="button" className={styles.menuBtn} aria-expanded={open} aria-controls="site-menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(o => !o)}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      <div id="site-menu" className={`${styles.sheet} ${open ? styles.open : ''}`} hidden={!open}>
        <nav aria-label="Main" className="container">
          {NAV.map(n => <Link key={n.href} href={n.href} aria-current={path === n.href ? 'page' : undefined}>{n.label}</Link>)}
          <Button href="/book" size="lg" block>Book classes</Button>
        </nav>
      </div>
      {open && <button type="button" className={styles.scrim} aria-label="Close menu" onClick={() => setOpen(false)} />}
    </header>
  );
}
