import type { ComponentProps, ReactNode } from 'react';
import styles from './Field.module.css';

type FieldProps = { id: string; label: ReactNode; error?: string; hint?: ReactNode; children: ReactNode };

/** Label + control + error/hint text. Pass an <Input>, <Select> or <PhoneInput> as the child. */
export function Field({ id, label, error, hint, children }: FieldProps) {
  return (
    <div className={`${styles.field} ${error ? styles.bad : ''}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error ? <p className={styles.err} id={`${id}-err`} role="alert">{error}</p> : hint ? <p className={styles.hint}>{hint}</p> : null}
    </div>
  );
}

export function Input({ invalid, ...props }: ComponentProps<'input'> & { invalid?: boolean }) {
  return <input className={styles.input} aria-invalid={invalid || undefined} aria-describedby={invalid ? `${props.id}-err` : undefined} {...props} />;
}

export function Select({ invalid, children, ...props }: ComponentProps<'select'> & { invalid?: boolean }) {
  return <select className={`${styles.input} ${styles.select}`} aria-invalid={invalid || undefined} {...props}>{children}</select>;
}

export function Textarea({ invalid, ...props }: ComponentProps<'textarea'> & { invalid?: boolean }) {
  return <textarea className={`${styles.input} ${styles.textarea}`} aria-invalid={invalid || undefined} {...props} />;
}

/** Kuwait mobile number: fixed +965 prefix, digits only. */
export function PhoneInput({ value, onChange, invalid, ...props }: Omit<ComponentProps<'input'>, 'onChange' | 'value'> & { value: string; onChange: (v: string) => void; invalid?: boolean }) {
  return (
    <div className={styles.prefix} data-invalid={invalid || undefined}>
      <span>+965</span>
      <input type="tel" inputMode="numeric" autoComplete="tel-national" value={value}
        onChange={e => onChange(e.target.value.replace(/\D/g, '').slice(0, 8))} aria-invalid={invalid || undefined} {...props} />
    </div>
  );
}

export function Checkbox({ id, checked, onChange, children, error }: { id: string; checked: boolean; onChange: (v: boolean) => void; children: ReactNode; error?: string }) {
  return (
    <div className={`${styles.field} ${error ? styles.bad : ''}`}>
      <label className={styles.check} htmlFor={id}>
        <input id={id} type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} />
        <span>{children}</span>
      </label>
      {error && <p className={styles.err} role="alert">{error}</p>}
    </div>
  );
}

/** Vertical stack of fields with consistent spacing; `columns` puts two side by side. */
export function FormGrid({ children, columns = 1 }: { children: ReactNode; columns?: 1 | 2 }) {
  return <div className={columns === 2 ? styles.grid2 : styles.grid}>{children}</div>;
}
