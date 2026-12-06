// Artifact build of the Ripple website: the same pages and components as the Next.js app,
// rendered as one page with hash routes so it can live at a claude.ai artifact link.
import { StrictMode, useEffect, useLayoutEffect, useRef, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import '@/app/globals.css';
import { BookingProvider } from '@/lib/booking';
import SiteLayout from '@/app/(site)/layout';
import BookLayout from '@/app/book/layout';
import HomePage from '@/app/(site)/page';
import ClassesPage from '@/app/(site)/classes/page';
import TimetablePage from '@/app/(site)/timetable/page';
import PricesPage from '@/app/(site)/prices/page';
import AboutPage from '@/app/(site)/about/page';
import FaqPage from '@/app/(site)/faq/page';
import ContactPage from '@/app/(site)/contact/page';
import ClassPage from '@/app/book/page';
import ChildrenPage from '@/app/book/children/page';
import DiscountPage from '@/app/book/discount/page';
import PayPage from '@/app/book/pay/page';
import ConfirmedPage from '@/app/book/confirmed/page';
import { ROUTES, splitHash, useHash, type Route } from './shims/navigation';

const PAGES: Record<Route, { Page: ComponentType; title: string; booking?: boolean }> = {
  home: { Page: HomePage, title: '' },
  classes: { Page: ClassesPage, title: 'Classes' },
  timetable: { Page: TimetablePage, title: 'Timetable' },
  prices: { Page: PricesPage, title: 'Prices' },
  about: { Page: AboutPage, title: 'Pool & safety' },
  faq: { Page: FaqPage, title: 'FAQ' },
  contact: { Page: ContactPage, title: 'Contact' },
  book: { Page: ClassPage, title: 'Book classes', booking: true },
  'book-children': { Page: ChildrenPage, title: 'Add your children', booking: true },
  'book-discount': { Page: DiscountPage, title: 'Family discount', booking: true },
  'book-pay': { Page: PayPage, title: 'Payment', booking: true },
  'book-confirmed': { Page: ConfirmedPage, title: 'Booking confirmed', booking: true },
};

function App() {
  const hash = useHash();
  const { route, section } = splitHash(hash);
  const last = useRef<Route>('home');
  const current: Route = route ?? last.current;
  const prev = useRef<Route | null>(null);

  useLayoutEffect(() => { last.current = current; });

  // new page → top of page (or the requested section); same page → just the section
  useEffect(() => {
    const changed = prev.current !== current;
    prev.current = current;
    const t = PAGES[current].title;
    document.title = t ? `${t} · Ripple Swim School` : 'Ripple Swim School';
    if (section) document.getElementById(section)?.scrollIntoView({ block: 'start' }); // the page is already rendered here
    else if (changed) window.scrollTo(0, 0);
  }, [current, section]);

  // in-page anchors such as "#ducks" scroll instead of changing the route
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href')!.slice(1);
      if ((ROUTES as readonly string[]).includes(id) || splitHash(id).route) return;
      const el = document.getElementById(id);
      if (el) { e.preventDefault(); el.scrollIntoView({ block: 'start' }); }
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  const { Page, booking } = PAGES[current];
  return booking
    ? <BookLayout params={Promise.resolve({})}><Page /></BookLayout>
    : <SiteLayout><Page /></SiteLayout>;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BookingProvider><App key="app" /></BookingProvider>
  </StrictMode>,
);
