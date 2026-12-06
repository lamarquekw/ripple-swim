'use client';

import { Calendar, Clock } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { GROUPS, MAX_AGE, MIN_AGE, SEASONS, SHIFTS, ageOn, fitsAge, fmtDay, periods } from '@/lib/data';
import { useBooking } from '@/lib/booking';
import { Button } from '@/components/Button';
import { Alert, BottomBar, Card } from '@/components/Card';
import { ChildCard, type ChildErrors } from '@/components/ChildCard';
import { ChildStepper } from '@/components/ChildStepper';
import { Chip } from '@/components/Chip';
import { GroupDot } from '@/components/GroupDot';
import { ScreenHeader } from '@/components/ScreenHeader';
import { EmptyState, Screen, ScreenBody } from '@/components/Screen';
import styles from '../book.module.css';

export default function ChildrenPage() {
  const router = useRouter();
  const { state, ready, spots, setChildCount, updateChild, removeChild } = useBooking();
  const [errors, setErrors] = useState<Record<number, ChildErrors>>({});
  const [summary, setSummary] = useState<string | null>(null);
  const hasClass = state.period != null && state.shift != null && state.group != null;

  // start with one child form so the parent can type straight away
  useEffect(() => { if (ready && hasClass && state.children.length === 0) setChildCount(1); }, [ready, hasClass, state.children.length, setChildCount]);

  if (!ready) return null;
  if (!hasClass) {
    return (
      <Screen>
        <ScreenHeader title="Add your children" backHref="/book" step={1} />
        <EmptyState title="Choose a class first" action={<Button href="/book">Choose a class</Button>}>Pick a period, shift and group, then add your children here.</EmptyState>
      </Screen>
    );
  }

  const season = SEASONS[state.season], period = periods(state.season)[state.period!], shift = SHIFTS[state.shift!], start = period.start;

  const validate = () => {
    const next: Record<number, ChildErrors> = {}, perGroup: Record<number, number> = {};
    state.children.forEach(c => { if (c.group != null) perGroup[c.group] = (perGroup[c.group] ?? 0) + 1; });
    for (const c of state.children) {
      const e: ChildErrors = {};
      if (!c.first.trim()) e.first = 'Enter a first name';
      if (!c.last.trim()) e.last = 'Enter a last name';
      if (!c.dob) e.dob = 'Choose the date of birth';
      else {
        const age = ageOn(c.dob, start);
        if (age < MIN_AGE || age > MAX_AGE) e.dob = `Classes are for ages ${MIN_AGE}–${MAX_AGE}`;
        else if (c.group == null) e.group = 'Choose a group';
        else if (!fitsAge(c.group, age)) e.group = `${GROUPS[c.group].name} is for ages ${GROUPS[c.group].min}–${GROUPS[c.group].max}`;
      }
      if (!e.group && c.group != null) {
        const left = spots(c.group) ?? 0;
        if (perGroup[c.group] > left) e.group = left === 0 ? `${GROUPS[c.group].name} is full for this slot` : `Only ${left} place${left === 1 ? '' : 's'} left in ${GROUPS[c.group].name}`;
      }
      if (Object.keys(e).length) next[c.id] = e;
    }
    setErrors(next);
    const bad = Object.keys(next).length;
    setSummary(bad ? `Check ${bad === 1 ? 'the child' : `${bad} children`} marked below.` : null);
    if (bad) {
      const firstId = Number(Object.keys(next)[0]);
      document.getElementById(`child-${firstId}-title`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    router.push('/book/discount');
  };

  const n = state.children.length;
  return (
    <Screen>
      <ScreenHeader title="Add your children" backHref="/book" step={1} />
      <ScreenBody>
        <Card title="Your class" action={<Button variant="link" href="/book">Change</Button>}>
          <div className={styles.summary}>
            <Chip>{season.name} {season.year}</Chip>
            <Chip icon={<Calendar />}>{period.name} · {fmtDay(period.start)}–{fmtDay(period.end)}</Chip>
            <Chip icon={<Clock />}>{shift.days} {shift.time}</Chip>
            <Chip icon={<GroupDot group={state.group!} />}>{GROUPS[state.group!].name}</Chip>
          </div>
        </Card>
        <ChildStepper value={Math.max(n, 1)} onChange={v => { setChildCount(v); setSummary(null); }} />
        {summary && <Alert tone="error" title={summary} />}
        <div className={styles.list}>
          {state.children.map((c, i) => (
            <ChildCard key={c.id} child={c} index={i} classStart={start} preferredGroup={state.group} spots={spots} errors={errors[c.id]}
              onChange={patch => { updateChild(c.id, patch); setErrors(e => ({ ...e, [c.id]: {} })); }}
              onRemove={n > 1 ? () => removeChild(c.id) : undefined} />
          ))}
        </div>
      </ScreenBody>
      <BottomBar>
        <Button size="lg" block onClick={validate}>Continue with {n} child{n === 1 ? '' : 'ren'}</Button>
      </BottomBar>
    </Screen>
  );
}
