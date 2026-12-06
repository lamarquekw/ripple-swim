'use client';

import { CreditCard, Lock, Store } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { totals } from '@/lib/pricing';
import { kwd } from '@/lib/data';
import { useBooking } from '@/lib/booking';
import { Button } from '@/components/Button';
import { Alert, BottomBar, Card } from '@/components/Card';
import { Checkbox, Field, FormGrid, Input, PhoneInput } from '@/components/Field';
import { OptionCard, OptionList } from '@/components/OptionCard';
import { PriceSummary } from '@/components/PriceSummary';
import { ScreenHeader } from '@/components/ScreenHeader';
import { EmptyState, Screen, ScreenBody } from '@/components/Screen';
import styles from '../book.module.css';

const KW_MOBILE = /^[569]\d{7}$/;
const luhn = (n: string) => { let s = 0, alt = false; for (let i = n.length - 1; i >= 0; i--) { let d = +n[i]; if (alt) { d *= 2; if (d > 9) d -= 9; } s += d; alt = !alt; } return s % 10 === 0; };
const expiryOk = (v: string) => {
  const m = /^(\d{2})\/(\d{2})$/.exec(v); if (!m) return false;
  const mo = +m[1], yr = 2000 + +m[2], now = new Date();
  return mo >= 1 && mo <= 12 && (yr > now.getFullYear() || (yr === now.getFullYear() && mo >= now.getMonth() + 1));
};

type Errors = Partial<Record<'name' | 'email' | 'phone' | 'emergency' | 'card' | 'cardName' | 'exp' | 'cvc' | 'terms', string>>;

export default function PayPage() {
  const router = useRouter();
  const { state, ready, setParent, setPay, confirm } = useBooking();
  // card details stay in this page only: never saved with the booking
  const [card, setCard] = useState({ number: '', name: '', exp: '', cvc: '' });
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);

  if (!ready) return null;
  const kids = state.children.filter(c => c.group != null && c.dob && c.first);
  if (kids.length === 0) {
    return (
      <Screen>
        <ScreenHeader title="Payment" backHref="/book/discount" step={3} />
        <EmptyState title="Nothing to pay for yet" action={<Button href="/book">Choose a class</Button>}>Choose a class and add your children first.</EmptyState>
      </Screen>
    );
  }
  const t = totals(state.season, kids.map(k => k.group!)), p = state.parent;

  const fillDemo = () => {
    setParent({ name: 'Noor Al-Sabah', email: 'noor.parent@example.com', phone: '55123456', emergency: '66123456' });
    setErrors(e => ({ ...e, name: undefined, email: undefined, phone: undefined, emergency: undefined }));
  };
  const testCard = () => {
    const y = (new Date().getFullYear() + 3) % 100;
    setCard({ number: '4242 4242 4242 4242', name: p.name || 'Noor Al-Sabah', exp: `12/${y}`, cvc: '123' });
    setErrors(e => ({ ...e, card: undefined, cardName: undefined, exp: undefined, cvc: undefined }));
  };

  const submit = () => {
    const e: Errors = {};
    if (p.name.trim().split(/\s+/).length < 2) e.name = 'Enter your first and last name';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(p.email.trim())) e.email = 'Enter a valid email, e.g. name@example.com';
    if (!KW_MOBILE.test(p.phone)) e.phone = 'Enter an 8-digit Kuwait mobile starting with 5, 6 or 9';
    if (!p.emergency) e.emergency = 'Add an emergency number (another adult)';
    else if (!KW_MOBILE.test(p.emergency)) e.emergency = 'Enter an 8-digit Kuwait mobile';
    else if (p.emergency === p.phone) e.emergency = 'Use a different number from yours';
    if (state.pay === 'card') {
      const digits = card.number.replace(/\D/g, '');
      if (digits.length < 15 || !luhn(digits)) e.card = 'Enter a valid card number';
      if (card.name.trim().length < 2) e.cardName = 'Enter the name on the card';
      if (!expiryOk(card.exp)) e.exp = 'Enter a valid future date (MM/YY)';
      if (!/^\d{3,4}$/.test(card.cvc)) e.cvc = '3 or 4 digits on the back';
    }
    if (!terms) e.terms = 'Please agree to the pool safety rules';
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) { document.getElementById(`pay-${first}`)?.focus(); return; }
    setBusy(true);
    setTimeout(() => {
      confirm({ ref: `RPL-${Math.floor(100000 + Math.random() * 900000)}`, total: t.total, percent: t.percent, discount: t.discount, paidBy: state.pay,
        cardLast4: state.pay === 'card' ? card.number.replace(/\D/g, '').slice(-4) : undefined });
      router.push('/book/confirmed');
    }, 1200);
  };
  const clear = (k: keyof Errors) => errors[k] && setErrors(e => ({ ...e, [k]: undefined }));
  const errorCount = Object.values(errors).filter(Boolean).length;

  return (
    <Screen>
      <ScreenHeader title="Payment" backHref="/book/discount" step={3} />
      <ScreenBody>
        <Button variant="link" className={styles.demo} onClick={fillDemo}>Fill with demo details</Button>
        {errorCount > 0 && <Alert tone="error" title={`Check ${errorCount} field${errorCount === 1 ? '' : 's'} below`} />}
        <Card title="Parent or guardian">
          <FormGrid>
            <Field id="pay-name" label="Full name" error={errors.name}>
              <Input id="pay-name" autoComplete="name" placeholder="First and last name" value={p.name} invalid={!!errors.name} onChange={e => { setParent({ name: e.target.value }); clear('name'); }} />
            </Field>
            <Field id="pay-email" label="Email" error={errors.email} hint="We send the confirmation here.">
              <Input id="pay-email" type="email" inputMode="email" autoComplete="email" placeholder="you@example.com" value={p.email} invalid={!!errors.email} onChange={e => { setParent({ email: e.target.value }); clear('email'); }} />
            </Field>
            <Field id="pay-phone" label="Mobile number" error={errors.phone}>
              <PhoneInput id="pay-phone" placeholder="5xxx xxxx" value={p.phone} invalid={!!errors.phone} onChange={v => { setParent({ phone: v }); clear('phone'); }} />
            </Field>
            <Field id="pay-emergency" label="Emergency contact number" error={errors.emergency}>
              <PhoneInput id="pay-emergency" placeholder="Another adult we can call" autoComplete="off" value={p.emergency} invalid={!!errors.emergency} onChange={v => { setParent({ emergency: v }); clear('emergency'); }} />
            </Field>
          </FormGrid>
        </Card>

        <Card title="Payment method">
          <OptionList label="Payment method">
            <OptionCard selected={state.pay === 'card'} onSelect={() => setPay('card')} leading={<CreditCard />} title="Credit or debit card" description="Pay now and your places are confirmed" />
            <OptionCard selected={state.pay === 'desk'} onSelect={() => setPay('desk')} leading={<Store />} title="Pay at reception" description="Places held for 48 hours" />
          </OptionList>
          {state.pay === 'card' && (
            <div className={styles.cardFields}>
              <Button variant="link" className={styles.demo} onClick={testCard}>Use test card</Button>
              <Field id="pay-card" label="Card number" error={errors.card}>
                <Input id="pay-card" inputMode="numeric" autoComplete="cc-number" placeholder="1234 5678 9012 3456" value={card.number} invalid={!!errors.card}
                  onChange={e => { const d = e.target.value.replace(/\D/g, '').slice(0, 16); setCard(c => ({ ...c, number: d.replace(/(.{4})(?=.)/g, '$1 ') })); clear('card'); }} />
              </Field>
              <Field id="pay-cardName" label="Name on card" error={errors.cardName}>
                <Input id="pay-cardName" autoComplete="cc-name" value={card.name} invalid={!!errors.cardName} onChange={e => { setCard(c => ({ ...c, name: e.target.value })); clear('cardName'); }} />
              </Field>
              <FormGrid columns={2}>
                <Field id="pay-exp" label="Expiry (MM/YY)" error={errors.exp}>
                  <Input id="pay-exp" inputMode="numeric" autoComplete="cc-exp" placeholder="MM/YY" value={card.exp} invalid={!!errors.exp}
                    onChange={e => { let d = e.target.value.replace(/\D/g, '').slice(0, 4); if (d.length >= 3) d = `${d.slice(0, 2)}/${d.slice(2)}`; setCard(c => ({ ...c, exp: d })); clear('exp'); }} />
                </Field>
                <Field id="pay-cvc" label="CVC" error={errors.cvc}>
                  <Input id="pay-cvc" inputMode="numeric" autoComplete="cc-csc" placeholder="123" value={card.cvc} invalid={!!errors.cvc}
                    onChange={e => { setCard(c => ({ ...c, cvc: e.target.value.replace(/\D/g, '').slice(0, 4) })); clear('cvc'); }} />
                </Field>
              </FormGrid>
            </div>
          )}
        </Card>

        <Card title="Order"><PriceSummary {...t} /></Card>
        <Checkbox id="pay-terms" checked={terms} error={errors.terms} onChange={v => { setTerms(v); clear('terms'); }}>
          I agree to the pool safety rules and confirm my children are fit to swim.
        </Checkbox>
      </ScreenBody>
      <BottomBar note={<><Lock />Secure checkout · prototype, no real charge</>}>
        <Button variant="coral" size="lg" block onClick={submit} disabled={busy} aria-busy={busy}>
          {busy ? 'Confirming your booking…' : state.pay === 'card' ? `Pay ${kwd(t.total)}` : `Reserve places · ${kwd(t.total)}`}
        </Button>
      </BottomBar>
    </Screen>
  );
}
