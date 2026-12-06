'use client';

import { useState } from 'react';
import { CONTACT } from '@/lib/site';
import { Button } from './Button';
import { Alert } from './Card';
import { Field, FormGrid, Input, PhoneInput, Select, Textarea } from './Field';
import styles from './ContactForm.module.css';

const TOPICS = ['Which group is right for my child', 'Booking or payment', 'Free trial class', 'Private lessons', 'Something else'];
type Errors = Partial<Record<'name' | 'email' | 'phone' | 'message', string>>;

/** Question form for parents. Validates on the page; this sample site doesn't send messages anywhere. */
export function ContactForm() {
  const [v, setV] = useState({ name: '', email: '', phone: '', topic: TOPICS[0], message: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);
  const set = (k: keyof typeof v, value: string) => { setV(s => ({ ...s, [k]: value })); setErrors(e => ({ ...e, [k]: undefined })); };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (v.name.trim().length < 2) next.name = 'Enter your name';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) next.email = 'Enter a valid email, e.g. name@example.com';
    if (v.phone && !/^[569]\d{7}$/.test(v.phone)) next.phone = 'Enter an 8-digit Kuwait mobile, or leave it empty';
    if (v.message.trim().length < 10) next.message = 'Tell us a little more (at least 10 characters)';
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) { document.getElementById(`contact-${first}`)?.focus(); return; }
    setSent(true);
  };

  if (sent) {
    return (
      <div className={styles.done}>
        <Alert tone="success" title={`Thanks, ${v.name.trim().split(' ')[0]}. Your message is ready.`}>
          This is a sample website, so it isn’t sent anywhere yet. For a quick answer, call {CONTACT.phone} or message us on WhatsApp at {CONTACT.whatsapp}.
        </Alert>
        <Button variant="outline" onClick={() => { setSent(false); setV(s => ({ ...s, message: '' })); }}>Write another message</Button>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <FormGrid>
        <Field id="contact-name" label="Your name" error={errors.name}>
          <Input id="contact-name" autoComplete="name" value={v.name} invalid={!!errors.name} onChange={e => set('name', e.target.value)} />
        </Field>
        <FormGrid columns={2}>
          <Field id="contact-email" label="Email" error={errors.email}>
            <Input id="contact-email" type="email" inputMode="email" autoComplete="email" value={v.email} invalid={!!errors.email} onChange={e => set('email', e.target.value)} />
          </Field>
          <Field id="contact-phone" label="Mobile (optional)" error={errors.phone}>
            <PhoneInput id="contact-phone" value={v.phone} invalid={!!errors.phone} onChange={x => set('phone', x)} />
          </Field>
        </FormGrid>
        <Field id="contact-topic" label="What’s it about?">
          <Select id="contact-topic" value={v.topic} onChange={e => set('topic', e.target.value)}>{TOPICS.map(t => <option key={t}>{t}</option>)}</Select>
        </Field>
        <Field id="contact-message" label="Message" error={errors.message} hint="Include your child’s age if you’re asking about groups.">
          <Textarea id="contact-message" rows={5} value={v.message} invalid={!!errors.message} onChange={e => set('message', e.target.value)} />
        </Field>
        <Button type="submit" size="lg" block>Send message</Button>
      </FormGrid>
    </form>
  );
}
