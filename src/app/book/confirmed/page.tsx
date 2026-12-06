'use client';

import { CalendarPlus, Check } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { GROUPS, SEASONS, SHIFTS, classDates, fmtWeekday, kwd, periods } from '@/lib/data';
import { useBooking } from '@/lib/booking';
import { Button } from '@/components/Button';
import { BottomBar, Card } from '@/components/Card';
import { DiscountBadge } from '@/components/DiscountBadge';
import { GroupDot } from '@/components/GroupDot';
import { DetailList } from '@/components/PriceSummary';
import { EmptyState, Screen, ScreenBody } from '@/components/Screen';
import styles from './confirmed.module.css';

export default function ConfirmedPage() {
  const router = useRouter();
  const { state, ready, reset } = useBooking();
  const [copied, setCopied] = useState<'yes' | 'no' | null>(null);
  if (!ready) return null;
  const c = state.confirmation;
  if (!c || state.period == null || state.shift == null) {
    return <Screen><ScreenBody><EmptyState title="No booking yet" action={<Button href="/">Browse seasons</Button>}>Your confirmation appears here after you book.</EmptyState></ScreenBody></Screen>;
  }

  const season = SEASONS[state.season], period = periods(state.season)[state.period], shift = SHIFTS[state.shift];
  const dates = classDates(state.season, state.period, state.shift);
  const kids = state.children.filter(k => k.group != null);
  const datesText = `Ripple Swim School · ${season.name} ${season.year} · booking ${c.ref}\nSwimmers: ${kids.map(k => k.first).join(', ')}\n`
    + dates.map((d, i) => `${i + 1}. ${fmtWeekday(d)} · ${shift.time}`).join('\n');

  const copy = async () => {
    try { await navigator.clipboard.writeText(datesText); setCopied('yes'); } catch { setCopied('no'); }
  };

  return (
    <Screen>
      <ScreenBody>
        <div className={styles.hero}>
          <div className={styles.check}><Check /></div>
          <h1>{c.paidBy === 'card' ? 'Payment successful' : 'Places reserved'}</h1>
          <p>
            {c.paidBy === 'card' ? 'You’re all booked' : 'Pay at reception within 48 hours to keep your places'}, {state.parent.name.split(' ')[0]}.
            A confirmation is on its way to <b>{state.parent.email}</b>.
          </p>
        </div>
        <Card>
          <DetailList rows={[
            ['Booking reference', c.ref],
            [c.paidBy === 'card' ? 'Amount paid' : 'Amount due', kwd(c.total)],
            ...(c.percent ? [['Family discount', <DiscountBadge key="d" count={kids.length} />] as [string, React.ReactNode]] : []),
            ['Payment', c.paidBy === 'card' ? `Card •••• ${c.cardLast4}` : 'At reception'],
            ['Season', `${season.name} ${season.year} · ${period.name}`],
            ['Schedule', `${shift.days} · ${shift.time}`],
            ['First class', fmtWeekday(dates[0])],
          ]} />
        </Card>
        <Card title="Swimmers">
          <ul className={styles.kids}>
            {kids.map(k => (
              <li key={k.id}>
                <span className={styles.avatar}>{(k.first[0] + (k.last[0] ?? '')).toUpperCase()}</span>
                <span><b>{k.first} {k.last}</b><small><GroupDot group={k.group!} />Lane {k.group! + 1} · {GROUPS[k.group!].name}</small></span>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="All 8 classes" action={<Button variant="outline" icon={<CalendarPlus />} onClick={copy}>Copy dates</Button>}>
          {copied === 'yes' && <p className={styles.copied}>Copied. Paste them into your calendar.</p>}
          {copied === 'no' && <p className={styles.copied}>Copying isn’t allowed here. Select the dates below instead.</p>}
          <ol className={styles.dates}>{dates.map(d => <li key={d.toISOString()}>{fmtWeekday(d)} · {shift.time}</li>)}</ol>
        </Card>
      </ScreenBody>
      <BottomBar>
        <Button size="lg" block onClick={() => { reset(); router.push('/'); }}>Book another season</Button>
      </BottomBar>
    </Screen>
  );
}
