'use client';

import { GROUPS, SEASONS, SESSIONS_PER_BLOCK, SHIFTS, ageOn, fmtDay, kwd, periods } from '@/lib/data';
import { nextDiscount, pricePerChild, totals } from '@/lib/pricing';
import { useBooking } from '@/lib/booking';
import { Button } from '@/components/Button';
import { BottomBar, Card } from '@/components/Card';
import { DiscountBadge, DiscountTiers } from '@/components/DiscountBadge';
import { GroupDot } from '@/components/GroupDot';
import { PriceSummary } from '@/components/PriceSummary';
import { ScreenHeader } from '@/components/ScreenHeader';
import { EmptyState, Screen, ScreenBody } from '@/components/Screen';
import styles from '../book.module.css';

export default function DiscountPage() {
  const { state, ready } = useBooking();
  if (!ready) return null;
  const kids = state.children.filter(c => c.group != null && c.dob && c.first);
  if (state.period == null || state.shift == null || kids.length === 0) {
    return (
      <Screen>
        <ScreenHeader title="Family discount" backHref="/book/children" step={2} />
        <EmptyState title="Add your children first" action={<Button href="/book/children">Add children</Button>}>Your discount is worked out from the children you book.</EmptyState>
      </Screen>
    );
  }

  const season = SEASONS[state.season], period = periods(state.season)[state.period], shift = SHIFTS[state.shift];
  const t = totals(state.season, kids.map(k => k.group!)), next = nextDiscount(kids.length);

  return (
    <Screen>
      <ScreenHeader title="Family discount" backHref="/book/children" step={2} />
      <ScreenBody>
        <Card title="Your family discount" action={<DiscountBadge count={kids.length} />}>
          <DiscountTiers count={kids.length} />
          <p className={styles.saved}>
            {t.percent ? <>You save <b>{kwd(t.discount)}</b> with the {t.percent}% family discount.</> : <>{next?.message}. </>}
            {next && t.percent > 0 && <> {next.message}.</>}
          </p>
          {next && <Button variant="outline" href="/book/children">Add another child</Button>}
        </Card>
        <Card title="Booking" action={<Button variant="link" href="/book/children">Edit</Button>}>
          <div className={styles.lines}>
            <div className={styles.line}><span>{season.name} {season.year} · {period.name}<small>{fmtDay(period.start)} – {fmtDay(period.end)} · {SESSIONS_PER_BLOCK} classes</small></span></div>
            <div className={styles.line}><span>{shift.name} shift<small>{shift.days} · {shift.time}</small></span></div>
            {kids.map(k => (
              <div key={k.id} className={styles.line}>
                <span>{k.first} {k.last}<small><GroupDot group={k.group!} />{GROUPS[k.group!].name} · age {ageOn(k.dob, period.start)}</small></span>
                <b>{kwd(pricePerChild(state.season, k.group!))}</b>
              </div>
            ))}
          </div>
        </Card>
        <Card title="Total"><PriceSummary {...t} /></Card>
      </ScreenBody>
      <BottomBar>
        <Button size="lg" block href="/book/pay">Continue to payment</Button>
      </BottomBar>
    </Screen>
  );
}
