'use client';

import { CircleAlert, CircleCheck, Trash2 } from 'lucide-react';
import { GROUPS, LEVELS, MAX_AGE, MIN_AGE, ageOn, fitsAge, isoDay, suggestGroup } from '@/lib/data';
import type { Child } from '@/lib/booking';
import { Field, FormGrid, Input, Select } from './Field';
import { GroupDot } from './GroupDot';
import styles from './ChildCard.module.css';

export type ChildErrors = Partial<Record<'first' | 'last' | 'dob' | 'group', string>>;

type ChildCardProps = {
  child: Child;
  index: number;
  /** First class day — ages are worked out for this date. */
  classStart: Date;
  /** The group the parent picked on the class step. */
  preferredGroup: number | null;
  spots: (group: number) => number | null;
  errors?: ChildErrors;
  onChange: (patch: Partial<Child>) => void;
  onRemove?: () => void;
};

/** One child's details. Picks the right group from the date of birth and explains any age mismatch with a one-tap fix. */
export function ChildCard({ child, index, classStart, preferredGroup, spots, errors = {}, onChange, onRemove }: ChildCardProps) {
  const id = (f: string) => `child-${child.id}-${f}`;
  const age = child.dob ? ageOn(child.dob, classStart) : null;
  const best = age != null ? suggestGroup(age, preferredGroup, spots) : -1;

  const setDob = (dob: string) => {
    const a = dob ? ageOn(dob, classStart) : null;
    const g = a != null ? suggestGroup(a, preferredGroup, spots) : -1;
    onChange({ dob, group: g >= 0 ? g : child.group });
  };

  let hint: { ok: boolean; text: string; fix?: number } | null = null as { ok: boolean; text: string; fix?: number } | null;
  if (age != null) {
    if (age < MIN_AGE || age > MAX_AGE) hint = { ok: false, text: `Will be ${age} when classes start. Classes are for ages ${MIN_AGE}–${MAX_AGE}.` };
    else if (child.group != null && fitsAge(child.group, age)) hint = { ok: true, text: `Age ${age} when classes start. ${GROUPS[child.group].name} fits.` };
    else if (best >= 0) hint = { ok: false, text: `Will be ${age} when classes start${child.group != null ? `, too ${age < GROUPS[child.group].min ? 'young' : 'old'} for ${GROUPS[child.group].name}` : ''}.`, fix: best };
    else hint = { ok: false, text: `Will be ${age}. No group for this age has places in this slot. Try another shift.` };
  }

  return (
    <section className={styles.card} aria-labelledby={id('title')}>
      <div className={styles.head}>
        <span className={styles.num}>{index + 1}</span>
        <h3 id={id('title')}>{child.first ? `${child.first} ${child.last}`.trim() : `Child ${index + 1}`}</h3>
        {child.group != null && <span className={styles.group}><GroupDot group={child.group} />{GROUPS[child.group].name}</span>}
        {onRemove && <button type="button" className={styles.remove} onClick={onRemove} aria-label={`Remove ${child.first || `child ${index + 1}`}`}><Trash2 /></button>}
      </div>
      <FormGrid>
        <FormGrid columns={2}>
          <Field id={id('first')} label="First name" error={errors.first}>
            <Input id={id('first')} value={child.first} autoComplete="off" invalid={!!errors.first} onChange={e => onChange({ first: e.target.value })} />
          </Field>
          <Field id={id('last')} label="Last name" error={errors.last}>
            <Input id={id('last')} value={child.last} autoComplete="off" invalid={!!errors.last} onChange={e => onChange({ last: e.target.value })} />
          </Field>
        </FormGrid>
        <Field id={id('dob')} label="Date of birth" error={errors.dob}>
          <Input id={id('dob')} type="date" value={child.dob} max={isoDay(new Date())} invalid={!!errors.dob} onChange={e => setDob(e.target.value)} />
        </Field>
        {hint && (
          <div className={`${styles.hint} ${hint.ok ? styles.ok : styles.bad}`}>
            {hint.ok ? <CircleCheck /> : <CircleAlert />}
            <div>
              {hint.text}
              {hint.fix != null && (() => {
                const fix = hint.fix;
                return <button type="button" onClick={() => onChange({ group: fix })}>Move to Lane {fix + 1} · {GROUPS[fix].name}</button>;
              })()}
            </div>
          </div>
        )}
        <Field id={id('group')} label="Group (lane)" error={errors.group}>
          <Select id={id('group')} value={child.group ?? ''} invalid={!!errors.group} onChange={e => onChange({ group: e.target.value === '' ? null : Number(e.target.value) })}>
            <option value="" disabled>Choose a group</option>
            {GROUPS.map((g, i) => {
              const left = spots(i);
              return <option key={g.id} value={i} disabled={left === 0}>Lane {i + 1} · {g.name} (ages {g.min}–{g.max}){left === 0 ? ' · full' : left != null ? ` · ${left} left` : ''}</option>;
            })}
          </Select>
        </Field>
        <Field id={id('level')} label="Swimming level">
          <Select id={id('level')} value={child.level} onChange={e => onChange({ level: Number(e.target.value) })}>
            {LEVELS.map((l, i) => <option key={l} value={i}>{l}</option>)}
          </Select>
        </Field>
      </FormGrid>
    </section>
  );
}
